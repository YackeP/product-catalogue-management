package com.example.product_management;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class ProductManagementApplicationTests {

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private AttributeDictionaryEntryRepository dictionaryEntryRepository;

	@Autowired
	private ProductRepository productRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void everyInitializedCategoryHasAnAttributeDefinition() {
		List<Category> categories = categoryRepository.findAll();
		List<AttributeDefinition> definitions = categories.stream()
			.flatMap(category -> category.getAttributeDefinitions().stream())
			.toList();
		assertFalse(categories.isEmpty(), "The initializer should create categories");
		assertTrue(
			categories.stream()
				.allMatch(category -> !category.getAttributeDefinitions().isEmpty()),
			"Every initialized category should have at least one attribute definition"
		);
		assertTrue(
			categories.stream()
				.filter(category -> category.getAttributeDefinitions().size() > 1)
				.count() >= 3,
			"Several initialized categories should have multiple attribute definitions"
		);
		assertTrue(
			definitions.stream()
				.map(definition -> definition.getType())
				.distinct()
				.count() >= 3,
			"Initialized attribute definitions should use multiple types"
		);
		assertTrue(
			definitions.stream().anyMatch(definition ->
				definition.getRequirement() == AttributeRequirement.REQUIRED
			),
			"Initialized attributes should include required definitions"
		);
		assertTrue(
			definitions.stream().anyMatch(definition ->
				definition.getRequirement() == AttributeRequirement.OPTIONAL
			),
			"Initialized attributes should include optional definitions"
		);
		assertTrue(
			definitions.stream().anyMatch(definition ->
				definition.getRequirement() == AttributeRequirement.REQUIRED_DRAFT
			),
			"Initialized attributes should include draft-required definitions"
		);
		assertTrue(
			definitions.stream().anyMatch(AttributeDefinition::isMultiValued),
			"Initialized attributes should include multi-valued definitions"
		);
		AttributeDefinition dictionaryDefinition = definitions.stream()
			.filter(definition -> definition.getType() == AttributeType.DICTIONARY)
			.findFirst()
			.orElseThrow(() -> new AssertionError("Initialized attributes should include a dictionary attribute"));
		assertTrue(dictionaryDefinition.getDictionary() != null);
		assertTrue(
			dictionaryEntryRepository
				.findAllByDictionaryOrderByValueAsc(dictionaryDefinition.getDictionary()).size() >= 3,
			"Initialized dictionary attributes should have sample values"
		);
		List<Product> products = productRepository.findAll();
		assertTrue(
			products.stream()
				.filter(product -> product.getStatus() == ProductStatus.ACTIVE)
				.allMatch(product -> product.missingRequiredAttributes().isEmpty()),
			"Active seeded products should have all required attributes"
		);
		assertTrue(
			products.stream()
				.filter(product -> product.getStatus() == ProductStatus.DRAFT)
				.anyMatch(product -> !product.missingRequiredAttributes().isEmpty()),
			"Some draft seeded products should be missing required attributes"
		);

		AttributeDefinition draftRequiredDefinition = definitions.stream()
			.filter(definition -> definition.getRequirement() == AttributeRequirement.REQUIRED_DRAFT)
			.findFirst()
			.orElseThrow();
		assertValuePresentAndMissingForApplicableProducts(products, draftRequiredDefinition);
		assertValuePresentAndMissingForApplicableProducts(products, dictionaryDefinition);
	}

	private void assertValuePresentAndMissingForApplicableProducts(
		List<Product> products,
		AttributeDefinition definition
	) {
		List<Product> applicableProducts = products.stream()
			.filter(product -> appliesTo(product, definition))
			.toList();
		assertTrue(
			applicableProducts.stream().anyMatch(product -> hasValue(product, definition)),
			"Some applicable products should have a value for " + definition.getCode()
		);
		assertTrue(
			applicableProducts.stream().anyMatch(product -> !hasValue(product, definition)),
			"Some applicable products should not have a value for " + definition.getCode()
		);
	}

	private boolean appliesTo(Product product, AttributeDefinition definition) {
		for (Category category = product.getCategory(); category != null; category = category.getParent()) {
			if (category.getId().equals(definition.getCategory().getId())) {
				return true;
			}
		}
		return false;
	}

	private boolean hasValue(Product product, AttributeDefinition definition) {
		return product.getAttributeValues().stream()
			.anyMatch(value -> value.getDefinition().getId().equals(definition.getId()));
	}

}
