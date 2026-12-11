package com.example.product_management.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.AttributeValue;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.exception.ApiValidationException;
import com.example.product_management.exception.ResourceNotFoundException;
import com.example.product_management.exception.ValidationIssue;
import com.example.product_management.repository.AttributeDefinitionRepository;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import com.example.product_management.repository.AttributeDictionaryRepository;
import com.example.product_management.repository.AttributeValueRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttributeDefinitionService {

	private final AttributeDefinitionRepository attributeDefinitionRepository;
	private final AttributeDictionaryRepository dictionaryRepository;
	private final AttributeDictionaryEntryRepository dictionaryEntryRepository;
	private final AttributeValueRepository attributeValueRepository;
	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public AttributeDefinitionService(
		AttributeDefinitionRepository attributeDefinitionRepository,
		AttributeDictionaryRepository dictionaryRepository,
		AttributeDictionaryEntryRepository dictionaryEntryRepository,
		AttributeValueRepository attributeValueRepository,
		CategoryRepository categoryRepository,
		ProductRepository productRepository
	) {
		this.attributeDefinitionRepository = attributeDefinitionRepository;
		this.dictionaryRepository = dictionaryRepository;
		this.dictionaryEntryRepository = dictionaryEntryRepository;
		this.attributeValueRepository = attributeValueRepository;
		this.categoryRepository = categoryRepository;
		this.productRepository = productRepository;
	}

	@Transactional
	public AttributeDefinition addDefinition(
		Long categoryId,
		String code,
		String name,
		AttributeType type,
		boolean required,
		boolean multiValued
	) {
		return addDefinition(categoryId, code, name, type, required, multiValued, null);
	}

	@Transactional
	public AttributeDefinition addDefinition(
		Long categoryId,
		String code,
		String name,
		AttributeType type,
		boolean required,
		boolean multiValued,
		Long dictionaryId
	) {
		return addDefinition(
			categoryId, code, name, type,
			required ? AttributeRequirement.REQUIRED : AttributeRequirement.OPTIONAL,
			multiValued, dictionaryId
		);
	}

	@Transactional
	public AttributeDefinition addDefinition(
		Long categoryId,
		String code,
		String name,
		AttributeType type,
		AttributeRequirement requestedRequirement,
		boolean multiValued,
		Long dictionaryId
	) {
		Category category = findCategory(categoryId);
		AttributeDictionary dictionary = findDictionary(type, dictionaryId);
		if (requestedRequirement == null) {
			throw new IllegalArgumentException("Attribute requirement is required");
		}
		ensureDictionaryAvailable(dictionary, null);
		String normalizedCode = normalizeCode(code);
		ensureCodeAvailable(category, normalizedCode, null);

		List<Category> affectedCategories = getCategorySubtree(category);
		AttributeRequirement requirement = requestedRequirement == AttributeRequirement.REQUIRED
			&& productRepository.existsByCategoryIn(affectedCategories)
				? AttributeRequirement.REQUIRED_DRAFT
				: requestedRequirement;
		AttributeDefinition definition = new AttributeDefinition(
			category, normalizedCode, name, type, requirement, multiValued, dictionary
		);
		category.addAttributeDefinition(definition);
		return attributeDefinitionRepository.save(definition);
	}

	@Transactional
	public AttributeDefinition editDefinition(
		Long definitionId,
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued
	) {
		AttributeDefinition definition = findDefinition(definitionId);
		Long dictionaryId = type == AttributeType.DICTIONARY && definition.getDictionary() != null
			? definition.getDictionary().getId()
			: null;
		return editDefinition(definition, name, type, requirement, multiValued, dictionaryId);
	}

	@Transactional
	public AttributeDefinition editDefinition(
		Long definitionId,
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued,
		Long dictionaryId
	) {
		return editDefinition(findDefinition(definitionId), name, type, requirement, multiValued, dictionaryId);
	}

	private AttributeDefinition editDefinition(
		AttributeDefinition definition,
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued,
		Long dictionaryId
	) {
		AttributeDictionary dictionary = findDictionary(type, dictionaryId);
		ensureDictionaryAvailable(dictionary, definition);

		validateExistingValues(definition, type, multiValued, dictionary);
		List<Category> affectedCategories = getCategorySubtree(definition.getCategory());
		AttributeRequirement updatedRequirement = resolveRequirement(
			definition, requirement, affectedCategories
		);

		definition.update(name, type, updatedRequirement, multiValued, dictionary);
		return attributeDefinitionRepository.save(definition);
	}

	private AttributeRequirement resolveRequirement(
		AttributeDefinition definition,
		AttributeRequirement requested,
		List<Category> affectedCategories
	) {
		if (requested == null) {
			throw new IllegalArgumentException("Attribute requirement is required");
		}
		if (requested != AttributeRequirement.REQUIRED) {
			return requested;
		}

		boolean productsExist = productRepository.existsByCategoryIn(affectedCategories);
		if (definition.getRequirement() == AttributeRequirement.REQUIRED_DRAFT) {
			List<Product> activeProducts = productRepository.findAllByCategoryInAndStatus(
				affectedCategories, ProductStatus.ACTIVE
			);
			List<ValidationIssue> issues = activeProducts.stream()
				.filter(product -> product.getAttributeValues().stream()
					.noneMatch(value -> sameDefinition(value.getDefinition(), definition)))
				.map(product -> new ValidationIssue(
					"products." + product.getId() + ".attributeValues." + definition.getId(),
					"Active product is missing required attribute '" + definition.getCode() + "'"
				))
				.toList();
			if (!issues.isEmpty()) {
				throw new ApiValidationException(
					"Cannot make attribute required while active products are missing it",
					issues
				);
			}
			return AttributeRequirement.REQUIRED;
		}
		if (definition.getRequirement() == AttributeRequirement.OPTIONAL && productsExist) {
			return AttributeRequirement.REQUIRED_DRAFT;
		}
		return AttributeRequirement.REQUIRED;
	}

	private void validateExistingValues(
		AttributeDefinition definition,
		AttributeType type,
		boolean multiValued,
		AttributeDictionary dictionary
	) {
		if (type == null) {
			throw new IllegalArgumentException("Attribute type is required");
		}
		List<AttributeValue> existingValues = attributeValueRepository.findAllByDefinition(definition);
		Map<Long, List<AttributeValue>> valuesByProduct = existingValues.stream()
			.collect(Collectors.groupingBy(value -> value.getProduct().getId()));
		for (List<AttributeValue> productValues : valuesByProduct.values()) {
			if (!multiValued && productValues.size() > 1) {
				throw new IllegalArgumentException("Attribute has multiple values and cannot become single-valued");
			}
			List<String> normalizedValues = new ArrayList<>();
			for (AttributeValue value : productValues) {
				String normalizedValue = AttributeValue.normalizeValue(type, value.getValue());
				if (type == AttributeType.DICTIONARY
					&& !dictionaryEntryRepository.existsByDictionaryAndValue(dictionary, normalizedValue)) {
					throw new IllegalArgumentException(
						"Existing product value is not in the selected dictionary: " + normalizedValue
					);
				}
				normalizedValues.add(normalizedValue);
			}
			if (normalizedValues.stream().distinct().count() != normalizedValues.size()) {
				throw new IllegalArgumentException("Attribute type change would create duplicate values");
			}
		}
	}

	private void ensureCodeAvailable(Category category, String code, AttributeDefinition ignored) {
		String normalized = code.toLowerCase(Locale.ROOT);
		for (Category current = category; current != null; current = current.getParent()) {
			boolean duplicate = current.getAttributeDefinitions().stream()
				.anyMatch(existing -> existing != ignored
					&& !sameDefinition(existing, ignored)
					&& existing.getCode().toLowerCase(Locale.ROOT).equals(normalized));
			if (duplicate) {
				throw new IllegalArgumentException("Attribute code already exists in this category hierarchy");
			}
		}
	}

	private List<Category> getCategorySubtree(Category root) {
		return categoryRepository.findAllByOrderByNameAsc().stream()
			.filter(candidate -> isDescendantOrSame(candidate, root))
			.toList();
	}

	private boolean isDescendantOrSame(Category candidate, Category root) {
		for (Category current = candidate; current != null; current = current.getParent()) {
			if (current == root || (current.getId() != null && current.getId().equals(root.getId()))) {
				return true;
			}
		}
		return false;
	}

	private Category findCategory(Long categoryId) {
		return categoryRepository.findById(categoryId)
			.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
	}

	private AttributeDefinition findDefinition(Long definitionId) {
		return attributeDefinitionRepository.findById(definitionId)
			.orElseThrow(() -> new ResourceNotFoundException("Attribute definition not found: " + definitionId));
	}

	private AttributeDictionary findDictionary(AttributeType type, Long dictionaryId) {
		if (type == null) {
			throw new IllegalArgumentException("Attribute type is required");
		}
		if (type != AttributeType.DICTIONARY) {
			if (dictionaryId != null) {
				throw new IllegalArgumentException("Only dictionary attributes can reference a dictionary");
			}
			return null;
		}
		if (dictionaryId == null) {
			throw new IllegalArgumentException("Dictionary attributes must reference a dictionary");
		}
		return dictionaryRepository.findById(dictionaryId)
			.orElseThrow(() -> new ResourceNotFoundException("Dictionary not found: " + dictionaryId));
	}

	private void ensureDictionaryAvailable(AttributeDictionary dictionary, AttributeDefinition ignored) {
		if (dictionary == null) {
			return;
		}
		boolean assignedToAnotherDefinition = ignored == null
			? attributeDefinitionRepository.existsByDictionary(dictionary)
			: attributeDefinitionRepository.existsByDictionaryAndIdNot(dictionary, ignored.getId());
		if (assignedToAnotherDefinition) {
			throw new IllegalArgumentException("Dictionary is already assigned to another attribute");
		}
	}

	private String normalizeCode(String code) {
		if (code == null || code.isBlank()) {
			throw new IllegalArgumentException("Attribute code must not be blank");
		}
		return code.trim();
	}

	private boolean sameDefinition(AttributeDefinition left, AttributeDefinition right) {
		return left == right || (right != null && left.getId() != null && left.getId().equals(right.getId()));
	}
}
