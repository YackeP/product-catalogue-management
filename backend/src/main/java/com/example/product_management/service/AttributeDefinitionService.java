package com.example.product_management.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.AttributeValue;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.AttributeDefinitionRepository;
import com.example.product_management.repository.AttributeValueRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttributeDefinitionService {

	private final AttributeDefinitionRepository attributeDefinitionRepository;
	private final AttributeValueRepository attributeValueRepository;
	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public AttributeDefinitionService(
		AttributeDefinitionRepository attributeDefinitionRepository,
		AttributeValueRepository attributeValueRepository,
		CategoryRepository categoryRepository,
		ProductRepository productRepository
	) {
		this.attributeDefinitionRepository = attributeDefinitionRepository;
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
		Category category = findCategory(categoryId);
		String normalizedCode = normalizeCode(code);
		ensureCodeAvailable(category, normalizedCode, null);

		List<Category> affectedCategories = getCategorySubtree(category);
		AttributeRequirement requirement = required
			? (productRepository.existsByCategoryIn(affectedCategories)
				? AttributeRequirement.REQUIRED_DRAFT
				: AttributeRequirement.REQUIRED)
			: AttributeRequirement.OPTIONAL;
		AttributeDefinition definition = new AttributeDefinition(
			category, normalizedCode, name, type, requirement, multiValued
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
		AttributeDefinition definition = attributeDefinitionRepository.findById(definitionId)
			.orElseThrow(() -> new IllegalArgumentException("Attribute definition not found: " + definitionId));

		validateExistingValues(definition, type, multiValued);
		List<Category> affectedCategories = getCategorySubtree(definition.getCategory());
		AttributeRequirement updatedRequirement = resolveRequirement(
			definition, requirement, affectedCategories
		);

		definition.update(name, type, updatedRequirement, multiValued);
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
			List<Product> missing = activeProducts.stream()
				.filter(product -> product.getAttributeValues().stream()
					.noneMatch(value -> sameDefinition(value.getDefinition(), definition)))
				.toList();
			if (!missing.isEmpty()) {
				throw new IllegalStateException(
					"Cannot make attribute required while active products are missing it"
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
		boolean multiValued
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
				normalizedValues.add(AttributeValue.normalizeValue(type, value.getValue()));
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
			.orElseThrow(() -> new IllegalArgumentException("Category not found: " + categoryId));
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
