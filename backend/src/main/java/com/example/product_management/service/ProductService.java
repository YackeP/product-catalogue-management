package com.example.product_management.service;

import java.util.ArrayDeque;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeValue;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.dto.CategoryPathDto;
import com.example.product_management.dto.ProductDto;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.ProductRepository;
import com.example.product_management.repository.AttributeDefinitionRepository;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

	private final ProductRepository productRepository;
	private final AttributeDefinitionRepository attributeDefinitionRepository;
	private final AttributeDictionaryEntryRepository dictionaryEntryRepository;

	public ProductService(
		ProductRepository productRepository,
		AttributeDefinitionRepository attributeDefinitionRepository,
		AttributeDictionaryEntryRepository dictionaryEntryRepository
	) {
		this.productRepository = productRepository;
		this.attributeDefinitionRepository = attributeDefinitionRepository;
		this.dictionaryEntryRepository = dictionaryEntryRepository;
	}

	@Transactional(readOnly = true)
	public List<ProductDto> getAllProducts() {
		return productRepository.findAllByOrderByIdAsc().stream()
			.map(this::toDto)
			.toList();
	}

	@Transactional
	public void updateAttributeValues(Long productId, Map<Long, List<String>> valuesByDefinitionId) {
		if (valuesByDefinitionId == null) {
			throw new IllegalArgumentException("Attribute value updates are required");
		}

		Product product = productRepository.findById(productId)
			.orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));
		Map<AttributeDefinition, List<String>> replacements = new LinkedHashMap<>();
		for (Map.Entry<Long, List<String>> update : valuesByDefinitionId.entrySet()) {
			AttributeDefinition definition = attributeDefinitionRepository.findById(update.getKey())
				.orElseThrow(() -> new IllegalArgumentException(
					"Attribute definition not found: " + update.getKey()
				));
			if (definition.getType() == AttributeType.DICTIONARY) {
				if (update.getValue() == null) {
					throw new IllegalArgumentException("Attribute values must not be null");
				}
				for (String value : update.getValue()) {
					String normalizedValue = AttributeValue.normalizeValue(definition.getType(), value);
					if (!dictionaryEntryRepository.existsByDictionaryAndValue(
						definition.getDictionary(), normalizedValue
					)) {
						throw new IllegalArgumentException(
							"Value is not in the dictionary for attribute: " + definition.getCode()
						);
					}
				}
			}
			replacements.put(definition, update.getValue());
		}

		product.replaceAttributeValues(replacements);
		List<AttributeDefinition> missing = product.missingRequiredAttributes();
		if (product.getStatus() == ProductStatus.ACTIVE && !missing.isEmpty()) {
			String missingCodes = missing.stream()
				.map(AttributeDefinition::getCode)
				.sorted()
				.collect(java.util.stream.Collectors.joining(", "));
			throw new IllegalStateException("Active product is missing required attributes: " + missingCodes);
		}
		productRepository.save(product);
	}

	private ProductDto toDto(Product product) {
		ArrayDeque<CategoryPathDto> categoryPath = new ArrayDeque<>();
		for (Category category = product.getCategory(); category != null; category = category.getParent()) {
			categoryPath.addFirst(new CategoryPathDto(category.getId(), category.getName()));
		}

		return new ProductDto(
			product.getId(),
			product.getEan(),
			product.getName(),
			product.getStatus(),
			product.getLastModifiedAt(),
			List.copyOf(categoryPath)
		);
	}
}
