package com.example.product_management.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.exception.ApiValidationException;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class AttributeEditingTest {

	@Autowired
	private AttributeDefinitionService attributeDefinitionService;

	@Autowired
	private ProductService productService;

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private ProductRepository productRepository;

	@Test
	void requiredDefinitionForPopulatedCategoryStartsAsDraftAndAppliesToDescendants() {
		Category books = findCategory("Books");
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			books.getId(), "author", "Author", AttributeType.TEXT, true, true
		);
		Product product = productInCategory("Crime", ProductStatus.DRAFT);

		assertEquals(AttributeRequirement.REQUIRED_DRAFT, definition.getRequirement());
		productService.updateAttributeValues(product.getId(), Map.of(definition.getId(), List.of("A. Writer")));
		assertEquals("A. Writer", productRepository.findById(product.getId()).orElseThrow()
			.getAttributeValues().stream()
			.filter(value -> value.getDefinition().getId().equals(definition.getId()))
			.findFirst()
			.orElseThrow()
			.getValue());
	}

	@Test
	void requiredDefinitionOnEmptyCategoryIsRequiredAndActiveProductsCannotRemainIncomplete() {
		Category category = categoryRepository.save(new Category("Empty category", null));
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			category.getId(), "weight", "Weight", AttributeType.NUMBER, true, false
		);
		Product product = productRepository.save(new Product(
			"9900000000001", "Weighted product", category, ProductStatus.ACTIVE
		));

		assertEquals(AttributeRequirement.REQUIRED, definition.getRequirement());
		assertThrows(
			ApiValidationException.class,
			() -> productService.updateAttributeValues(product.getId(), Map.of())
		);
	}

	@Test
	void requiredDraftCannotBecomeRequiredUntilEveryAffectedActiveProductHasAValue() {
		Category books = findCategory("Books");
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			books.getId(), "publisher", "Publisher", AttributeType.TEXT, true, false
		);
		List<Product> activeProducts = productsInSubtree(books, ProductStatus.ACTIVE);

		assertFalse(activeProducts.isEmpty());
		assertThrows(
			ApiValidationException.class,
			() -> attributeDefinitionService.editDefinition(
				definition.getId(), "Publisher", AttributeType.TEXT,
				AttributeRequirement.REQUIRED, false
			)
		);

		for (Product product : activeProducts) {
			productService.updateAttributeValues(product.getId(), Map.of(definition.getId(), List.of("Press")));
		}
		AttributeDefinition edited = attributeDefinitionService.editDefinition(
			definition.getId(), "Publisher", AttributeType.TEXT,
			AttributeRequirement.REQUIRED, false
		);
		assertEquals(AttributeRequirement.REQUIRED, edited.getRequirement());
	}

	@Test
	void definitionEditsRejectInvalidMetadataAndKeepCodeImmutable() {
		Category books = findCategory("Books");
		Category crime = findCategory("Crime");
		AttributeDefinition local = attributeDefinitionService.addDefinition(
			crime.getId(), "local-code", "Local value", AttributeType.TEXT, false, false
		);

		assertThrows(
			IllegalArgumentException.class,
			() -> attributeDefinitionService.editDefinition(
				local.getId(), " ", AttributeType.TEXT,
				AttributeRequirement.OPTIONAL, false
			)
		);
		AttributeDefinition updated = attributeDefinitionService.editDefinition(
			local.getId(), "Updated local label", AttributeType.TEXT,
			AttributeRequirement.OPTIONAL, false
		);
		assertEquals("Updated local label", updated.getName());
		assertEquals("local-code", updated.getCode());
	}

	@Test
	void valuesAreTypeCheckedApplicableAndRespectMultiplicity() {
		Category books = findCategory("Books");
		AttributeDefinition number = attributeDefinitionService.addDefinition(
			books.getId(), "page-count", "Page count", AttributeType.NUMBER, false, false
		);
		AttributeDefinition authors = attributeDefinitionService.addDefinition(
			books.getId(), "contributors", "Contributors", AttributeType.TEXT, false, true
		);
		AttributeDefinition illustrated = attributeDefinitionService.addDefinition(
			books.getId(), "illustrated", "Illustrated", AttributeType.BOOLEAN, false, false
		);
		Product product = productInCategory("Crime", ProductStatus.DRAFT);

		productService.updateAttributeValues(product.getId(), Map.of(
			number.getId(), List.of("12.00"),
			authors.getId(), List.of("One Author", "Another Author"),
			illustrated.getId(), List.of("TRUE")
		));
		Map<String, List<String>> valuesByCode = productRepository.findById(product.getId()).orElseThrow()
			.getAttributeValues().stream()
			.collect(Collectors.groupingBy(
				value -> value.getDefinition().getCode(),
				Collectors.mapping(value -> value.getValue(), Collectors.toList())
			));
		assertEquals(List.of("12"), valuesByCode.get("page-count"));
		assertEquals(List.of("One Author", "Another Author"), valuesByCode.get("contributors"));
		assertEquals(List.of("true"), valuesByCode.get("illustrated"));
	}

	@Test
	void invalidAndDuplicateValuesAreRejected() {
		Category books = findCategory("Books");
		AttributeDefinition number = attributeDefinitionService.addDefinition(
			books.getId(), "page-count", "Page count", AttributeType.NUMBER, false, false
		);
		AttributeDefinition single = attributeDefinitionService.addDefinition(
			books.getId(), "edition", "Edition", AttributeType.TEXT, false, false
		);
		AttributeDefinition bool = attributeDefinitionService.addDefinition(
			books.getId(), "is-illustrated", "Illustrated", AttributeType.BOOLEAN, false, false
		);
		AttributeDefinition notApplicable = attributeDefinitionService.addDefinition(
			findCategory("Electronics").getId(), "voltage", "Voltage", AttributeType.NUMBER, false, false
		);
		Product product = productInCategory("Crime", ProductStatus.DRAFT);

		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(product.getId(), Map.of(bool.getId(), List.of("yes")))
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(product.getId(), Map.of(single.getId(), List.of(" ")))
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(
				product.getId(), Map.of(notApplicable.getId(), List.of("220"))
			)
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(product.getId(), Map.of(number.getId(), List.of("12 pages")))
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(
				product.getId(), Map.of(single.getId(), List.of("first", "second"))
			)
		);
		AttributeDefinition multiNumber = attributeDefinitionService.addDefinition(
			books.getId(), "measurements", "Measurements", AttributeType.NUMBER, false, true
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(
				product.getId(), Map.of(multiNumber.getId(), List.of("2", "2.0"))
			)
		);
	}

	private Category findCategory(String name) {
		return categoryRepository.findAllByOrderByNameAsc().stream()
			.filter(category -> category.getName().equals(name))
			.findFirst()
			.orElseThrow();
	}

	private Product productInCategory(String categoryName, ProductStatus status) {
		return productRepository.findAllByOrderByIdAsc().stream()
			.filter(product -> product.getCategory().getName().equals(categoryName))
			.filter(product -> product.getStatus() == status)
			.findFirst()
			.orElseThrow();
	}

	private List<Product> productsInSubtree(Category root, ProductStatus status) {
		return productRepository.findAllByOrderByIdAsc().stream()
			.filter(product -> product.getStatus() == status)
			.filter(product -> isInSubtree(product.getCategory(), root))
			.toList();
	}

	private boolean isInSubtree(Category candidate, Category root) {
		for (Category current = candidate; current != null; current = current.getParent()) {
			if (current.getId().equals(root.getId())) {
				return true;
			}
		}
		return false;
	}
}
