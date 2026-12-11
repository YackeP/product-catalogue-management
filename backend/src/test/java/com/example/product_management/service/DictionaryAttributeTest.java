package com.example.product_management.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class DictionaryAttributeTest {

	@Autowired
	private AttributeDefinitionService attributeDefinitionService;

	@Autowired
	private AttributeDictionaryService dictionaryService;

	@Autowired
	private ProductService productService;

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private ProductRepository productRepository;

	@Test
	void dictionaryAttributeAcceptsOnlyAnEntryFromItsDictionary() {
		AttributeDictionary dictionary = dictionaryService.createDictionary("Publishers");
		dictionaryService.addEntry(dictionary.getId(), "Example Press");
		Category books = findCategory("Books");
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			books.getId(), "publisher", "Publisher", AttributeType.DICTIONARY, false, false, dictionary.getId()
		);
		Product product = productInCategory("Crime");

		productService.updateAttributeValues(product.getId(), Map.of(
			definition.getId(), List.of(" Example Press ")
		));
		assertEquals("Example Press", productRepository.findById(product.getId()).orElseThrow()
			.getAttributeValues().stream()
			.filter(value -> value.getDefinition().getId().equals(definition.getId()))
			.findFirst()
			.orElseThrow()
			.getValue());
	}

	@Test
	void rejectsMissingDictionaryEntriesAndInvalidDefinitionAssociations() {
		AttributeDictionary dictionary = dictionaryService.createDictionary("Sizes");
		Category books = findCategory("Books");
		Product product = productInCategory("Crime");
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			books.getId(), "size", "Size", AttributeType.DICTIONARY, false, false, dictionary.getId()
		);

		assertThrows(
			IllegalArgumentException.class,
			() -> productService.updateAttributeValues(product.getId(), Map.of(
				definition.getId(), List.of("Unavailable size")
			))
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> attributeDefinitionService.addDefinition(
				books.getId(), "missing-dictionary", "Missing dictionary",
				AttributeType.DICTIONARY, false, false
			)
		);
		assertThrows(
			IllegalArgumentException.class,
			() -> attributeDefinitionService.addDefinition(
				books.getId(), "text-with-dictionary", "Text with dictionary",
				AttributeType.TEXT, false, false, dictionary.getId()
			)
		);
	}

	@Test
	void dictionaryEntriesAreTrimmedAndCannotBeDuplicated() {
		AttributeDictionary dictionary = dictionaryService.createDictionary("Colours");
		assertEquals("Blue", dictionaryService.addEntry(dictionary.getId(), " Blue ").getValue());
		assertThrows(
			IllegalArgumentException.class,
			() -> dictionaryService.addEntry(dictionary.getId(), "Blue")
		);
	}

	@Test
	void aDictionaryCannotBeAssignedToMoreThanOneAttribute() {
		AttributeDictionary dictionary = dictionaryService.createDictionary("Shared dictionary");
		Category books = findCategory("Books");
		attributeDefinitionService.addDefinition(
			books.getId(), "first-attribute", "First", AttributeType.DICTIONARY, false, false, dictionary.getId()
		);

		assertThrows(
			IllegalArgumentException.class,
			() -> attributeDefinitionService.addDefinition(
				books.getId(), "second-attribute", "Second",
				AttributeType.DICTIONARY, false, false, dictionary.getId()
			)
		);
	}

	@Test
	void definitionCannotSwitchToADictionaryThatExcludesExistingProductValues() {
		AttributeDictionary firstDictionary = dictionaryService.createDictionary("First dictionary");
		dictionaryService.addEntry(firstDictionary.getId(), "Existing value");
		AttributeDictionary secondDictionary = dictionaryService.createDictionary("Second dictionary");
		dictionaryService.addEntry(secondDictionary.getId(), "Other value");
		Category books = findCategory("Books");
		AttributeDefinition definition = attributeDefinitionService.addDefinition(
			books.getId(), "brand", "Brand", AttributeType.DICTIONARY, false, false, firstDictionary.getId()
		);
		Product product = productInCategory("Crime");
		productService.updateAttributeValues(product.getId(), Map.of(
			definition.getId(), List.of("Existing value")
		));

		assertThrows(
			IllegalArgumentException.class,
			() -> attributeDefinitionService.editDefinition(
				definition.getId(), "Brand", AttributeType.DICTIONARY,
				AttributeRequirement.OPTIONAL, false, secondDictionary.getId()
			)
		);
	}

	private Category findCategory(String name) {
		return categoryRepository.findAllByOrderByNameAsc().stream()
			.filter(category -> category.getName().equals(name))
			.findFirst()
			.orElseThrow();
	}

	private Product productInCategory(String categoryName) {
		return productRepository.findAllByOrderByIdAsc().stream()
			.filter(product -> product.getCategory().getName().equals(categoryName))
			.filter(product -> product.getStatus() == ProductStatus.DRAFT)
			.findFirst()
			.orElseThrow();
	}
}
