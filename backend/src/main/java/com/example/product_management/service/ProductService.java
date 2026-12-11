package com.example.product_management.service;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.example.product_management.dto.CategoryPathDto;
import com.example.product_management.dto.ProductAttributeDto;
import com.example.product_management.dto.ProductDetailDto;
import com.example.product_management.dto.ProductDto;
import com.example.product_management.dto.ProductRequest;
import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.AttributeValue;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.exception.ResourceNotFoundException;
import com.example.product_management.exception.ApiValidationException;
import com.example.product_management.exception.ValidationIssue;
import com.example.product_management.repository.AttributeDefinitionRepository;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;
	private final AttributeDefinitionRepository attributeDefinitionRepository;
	private final AttributeDictionaryEntryRepository dictionaryEntryRepository;

	public ProductService(
		ProductRepository productRepository,
		CategoryRepository categoryRepository,
		AttributeDefinitionRepository attributeDefinitionRepository,
		AttributeDictionaryEntryRepository dictionaryEntryRepository
	) {
		this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
		this.attributeDefinitionRepository = attributeDefinitionRepository;
		this.dictionaryEntryRepository = dictionaryEntryRepository;
	}

	@Transactional(readOnly = true)
	public List<ProductDto> getAllProducts() {
		return productRepository.findAllByOrderByIdAsc().stream()
			.map(this::toDto)
			.toList();
	}

	@Transactional(readOnly = true)
	public ProductDetailDto getProduct(Long productId) {
		return toDetailDto(findProduct(productId));
	}

	@Transactional
	public ProductDetailDto addProduct(ProductRequest request) {
		if (request == null) {
			throw new IllegalArgumentException("Product data is required");
		}
		Category category = findCategory(request.categoryId());
		ProductStatus status = request.status() == null ? ProductStatus.DRAFT : request.status();
		if (productRepository.existsByEan(request.ean())) {
			throw new IllegalArgumentException("Product EAN already exists");
		}

		Product product = new Product(request.ean(), request.name(), category, status);
		productRepository.save(product);
		product.replaceAllAttributeValues(resolveAttributeValues(request.attributeValues()));
		validateNewProduct(product);
		return toDetailDto(productRepository.saveAndFlush(product));
	}

	@Transactional
	public ProductDetailDto editProduct(Long productId, ProductRequest request) {
		if (request == null) {
			throw new IllegalArgumentException("Product data is required");
		}
		Product product = findProduct(productId);
		Category category = findCategory(request.categoryId());
		if (productRepository.existsByEanAndIdNot(request.ean(), productId)) {
			throw new IllegalArgumentException("Product EAN already exists");
		}

		product.updateDetails(request.ean(), request.name(), category, request.status());
		product.replaceAllAttributeValues(resolveAttributeValues(request.attributeValues()));
		validateActiveProduct(product);
		return toDetailDto(productRepository.saveAndFlush(product));
	}

	@Transactional
	public void deleteProduct(Long productId) {
		productRepository.delete(findProduct(productId));
	}

	@Transactional
	public void updateAttributeValues(Long productId, Map<Long, List<String>> valuesByDefinitionId) {
		if (valuesByDefinitionId == null) {
			throw new IllegalArgumentException("Attribute value updates are required");
		}

		Product product = findProduct(productId);
		product.replaceAttributeValues(resolveAttributeValues(valuesByDefinitionId));
		validateActiveProduct(product);
		productRepository.save(product);
	}

	private Map<AttributeDefinition, List<String>> resolveAttributeValues(
		Map<Long, List<String>> valuesByDefinitionId
	) {
		Map<AttributeDefinition, List<String>> replacements = new LinkedHashMap<>();
		if (valuesByDefinitionId == null) {
			return replacements;
		}
		for (Map.Entry<Long, List<String>> update : valuesByDefinitionId.entrySet()) {
			if (update.getKey() == null) {
				throw new IllegalArgumentException("Attribute definition ID is required");
			}
			AttributeDefinition definition = attributeDefinitionRepository.findById(update.getKey())
				.orElseThrow(() -> new ResourceNotFoundException(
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
		return replacements;
	}

	private void validateNewProduct(Product product) {
		List<AttributeDefinition> missing = product.getStatus() == ProductStatus.ACTIVE
			? product.missingRequiredAttributes(true)
			: product.missingRequiredDraftAttributes();
		if (!missing.isEmpty()) {
			throw validationFailure("New product is missing required attributes", missing);
		}
		validateActiveProduct(product);
	}

	private void validateActiveProduct(Product product) {
		if (product.getStatus() != ProductStatus.ACTIVE) {
			return;
		}
		List<AttributeDefinition> missing = product.missingRequiredAttributes();
		if (!missing.isEmpty()) {
			throw validationFailure("Active product is missing required attributes", missing);
		}
	}

	private ApiValidationException validationFailure(
		String message,
		List<AttributeDefinition> missingDefinitions
	) {
		List<ValidationIssue> issues = missingDefinitions.stream()
			.map(definition -> new ValidationIssue(
				"attributeValues." + definition.getId(),
				"Required attribute '" + definition.getCode() + "' must have a value"
			))
			.toList();
		return new ApiValidationException(message, issues);
	}

	private ProductDto toDto(Product product) {
		List<AttributeDefinition> requiredDefinitions = applicableDefinitions(product.getCategory()).stream()
			.filter(definition -> definition.getRequirement().isRequired())
			.toList();
		int filled = (int) requiredDefinitions.stream()
			.filter(definition -> hasValue(product, definition))
			.count();
		return new ProductDto(
			product.getId(),
			product.getEan(),
			product.getName(),
			product.getStatus(),
			product.getLastModifiedAt(),
			categoryPath(product.getCategory()),
			filled,
			requiredDefinitions.size()
		);
	}

	private ProductDetailDto toDetailDto(Product product) {
		List<ProductAttributeDto> attributes = applicableDefinitions(product.getCategory()).stream()
			.map(definition -> new ProductAttributeDto(
				definition.getId(),
				definition.getCode(),
				definition.getName(),
				definition.getType(),
				definition.getRequirement(),
				definition.isMultiValued(),
				definition.getDictionary() == null ? null : definition.getDictionary().getId(),
				definition.getDictionary() == null ? null : definition.getDictionary().getName(),
				product.getAttributeValues().stream()
					.filter(value -> sameDefinition(value.getDefinition(), definition))
					.map(AttributeValue::getValue)
					.toList()
			))
			.toList();
		return new ProductDetailDto(
			product.getId(),
			product.getEan(),
			product.getName(),
			product.getStatus(),
			product.getLastModifiedAt(),
			categoryPath(product.getCategory()),
			attributes
		);
	}

	private List<AttributeDefinition> applicableDefinitions(Category category) {
		ArrayDeque<Category> ancestry = new ArrayDeque<>();
		for (Category current = category; current != null; current = current.getParent()) {
			ancestry.addFirst(current);
		}
		List<AttributeDefinition> definitions = new ArrayList<>();
		for (Category current : ancestry) {
			definitions.addAll(current.getAttributeDefinitions());
		}
		return definitions;
	}

	private List<CategoryPathDto> categoryPath(Category category) {
		ArrayDeque<CategoryPathDto> path = new ArrayDeque<>();
		for (Category current = category; current != null; current = current.getParent()) {
			path.addFirst(new CategoryPathDto(current.getId(), current.getName()));
		}
		return List.copyOf(path);
	}

	private boolean hasValue(Product product, AttributeDefinition definition) {
		return product.getAttributeValues().stream()
			.anyMatch(value -> sameDefinition(value.getDefinition(), definition));
	}

	private boolean sameDefinition(AttributeDefinition left, AttributeDefinition right) {
		return left == right || (left.getId() != null && left.getId().equals(right.getId()));
	}

	private Product findProduct(Long productId) {
		return productRepository.findById(productId)
			.orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
	}

	private Category findCategory(Long categoryId) {
		if (categoryId == null) {
			throw new IllegalArgumentException("Product category is required");
		}
		return categoryRepository.findById(categoryId)
			.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
	}
}
