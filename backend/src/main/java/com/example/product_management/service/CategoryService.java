package com.example.product_management.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.example.product_management.dto.AttributeDefinitionDto;
import com.example.product_management.dto.CategoryAttributeDefinitionRequest;
import com.example.product_management.dto.CategoryDetailDto;
import com.example.product_management.dto.CategoryDto;
import com.example.product_management.dto.CategoryRequest;
import com.example.product_management.dto.CategorySummaryDto;
import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.exception.ApiValidationException;
import com.example.product_management.exception.ResourceNotFoundException;
import com.example.product_management.exception.ValidationIssue;
import com.example.product_management.repository.AttributeDefinitionRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

	private final CategoryRepository categoryRepository;
	private final AttributeDefinitionRepository attributeDefinitionRepository;
	private final AttributeDefinitionService attributeDefinitionService;
	private final ProductRepository productRepository;

	public CategoryService(
		CategoryRepository categoryRepository,
		AttributeDefinitionRepository attributeDefinitionRepository,
		AttributeDefinitionService attributeDefinitionService,
		ProductRepository productRepository
	) {
		this.categoryRepository = categoryRepository;
		this.attributeDefinitionRepository = attributeDefinitionRepository;
		this.attributeDefinitionService = attributeDefinitionService;
		this.productRepository = productRepository;
	}

	@Transactional(readOnly = true)
	public List<CategoryDto> getCategoryTree() {
		List<Category> categories = categoryRepository.findAllByOrderByNameAsc();
		List<Category> roots = new ArrayList<>();
		Map<Long, List<Category>> childrenByParentId = new HashMap<>();

		for (Category category : categories) {
			Category parent = category.getParent();
			if (parent == null) {
				roots.add(category);
			} else {
				childrenByParentId.computeIfAbsent(parent.getId(), ignored -> new ArrayList<>()).add(category);
			}
		}

		return roots.stream()
			.map(root -> toDto(root, childrenByParentId))
			.toList();
	}

	@Transactional(readOnly = true)
	public CategoryDetailDto getCategory(Long categoryId) {
		return toDetailDto(findCategory(categoryId));
	}

	@Transactional
	public CategoryDetailDto addCategory(CategoryRequest request) {
		if (request == null) {
			throw new IllegalArgumentException("Category data is required");
		}
		Category parent = request.parentId() == null ? null : findCategory(request.parentId());
		Category category = categoryRepository.saveAndFlush(new Category(request.name(), parent));
		updateAttributeDefinitions(category, request.attributeDefinitions());
		return toDetailDto(categoryRepository.saveAndFlush(category));
	}

	@Transactional
	public CategoryDetailDto editCategory(Long categoryId, CategoryRequest request) {
		if (request == null) {
			throw new IllegalArgumentException("Category data is required");
		}
		Category category = findCategory(categoryId);
		Category parent = request.parentId() == null ? null : findCategory(request.parentId());
		category.updateDetails(request.name(), parent);
		updateAttributeDefinitions(category, request.attributeDefinitions());
		validateActiveProducts(category);
		return toDetailDto(categoryRepository.saveAndFlush(category));
	}

	private void updateAttributeDefinitions(
		Category category,
		List<CategoryAttributeDefinitionRequest> requests
	) {
		if (requests == null) {
			return;
		}
		for (CategoryAttributeDefinitionRequest request : requests) {
			if (request == null) {
				throw new IllegalArgumentException("Attribute definition data must not be null");
			}
			if (request.id() == null) {
				attributeDefinitionService.addDefinition(
					category.getId(),
					request.code(),
					request.name(),
					request.type(),
					request.requirement(),
					request.multiValued(),
					request.dictionaryId()
				);
				continue;
			}

			AttributeDefinition definition = attributeDefinitionRepository.findById(request.id())
				.orElseThrow(() -> new ResourceNotFoundException(
					"Attribute definition not found: " + request.id()
				));
			if (!sameCategory(definition.getCategory(), category)) {
				throw new IllegalArgumentException("Attribute definition does not belong to this category");
			}
			if (request.code() != null && !request.code().equals(definition.getCode())) {
				throw new IllegalArgumentException("Attribute code cannot be changed");
			}
			attributeDefinitionService.editDefinition(
				definition.getId(),
				request.name(),
				request.type(),
				request.requirement(),
				request.multiValued(),
				request.dictionaryId()
			);
		}
	}

	private void validateActiveProducts(Category root) {
		List<Category> affectedCategories = categoryRepository.findAllByOrderByNameAsc().stream()
			.filter(candidate -> isDescendantOrSame(candidate, root))
			.toList();
		List<ValidationIssue> issues = productRepository
			.findAllByCategoryInAndStatus(affectedCategories, ProductStatus.ACTIVE).stream()
			.flatMap(product -> product.missingRequiredAttributes().stream()
				.map(definition -> new ValidationIssue(
					"products." + product.getId() + ".attributeValues." + definition.getId(),
					"Active product is missing required attribute '" + definition.getCode() + "'"
				)))
			.toList();
		if (!issues.isEmpty()) {
			throw new ApiValidationException(
				"Category change would leave active products incomplete",
				issues
			);
		}
	}

	private boolean isDescendantOrSame(Category candidate, Category root) {
		for (Category current = candidate; current != null; current = current.getParent()) {
			if (sameCategory(current, root)) {
				return true;
			}
		}
		return false;
	}

	private boolean sameCategory(Category left, Category right) {
		return left == right || (left.getId() != null && left.getId().equals(right.getId()));
	}

	private Category findCategory(Long categoryId) {
		return categoryRepository.findById(categoryId)
			.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
	}

	private CategoryDto toDto(Category category, Map<Long, List<Category>> childrenByParentId) {
		List<CategoryDto> children = childrenByParentId
			.getOrDefault(category.getId(), List.of())
			.stream()
			.map(child -> toDto(child, childrenByParentId))
			.toList();

		return new CategoryDto(category.getId(), category.getName(), children);
	}

	private CategoryDetailDto toDetailDto(Category category) {
		List<CategorySummaryDto> children = category.getChildren().stream()
			.map(child -> new CategorySummaryDto(child.getId(), child.getName()))
			.toList();
		List<AttributeDefinitionDto> definitions = category.getAttributeDefinitions().stream()
			.sorted((left, right) -> left.getCode().compareToIgnoreCase(right.getCode()))
			.map(definition -> new AttributeDefinitionDto(
				definition.getId(),
				definition.getCode(),
				definition.getName(),
				definition.getType(),
				definition.getRequirement(),
				definition.isMultiValued(),
				definition.getDictionary() == null ? null : definition.getDictionary().getId(),
				definition.getDictionary() == null ? null : definition.getDictionary().getName()
			))
			.toList();
		return new CategoryDetailDto(
			category.getId(),
			category.getName(),
			category.getParent() == null ? null : category.getParent().getId(),
			children,
			definitions
		);
	}
}
