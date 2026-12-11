package com.example.product_management.utils;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeDictionaryEntry;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import com.example.product_management.repository.AttributeDictionaryRepository;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class ProductDataInitializer implements CommandLineRunner {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;
	private final AttributeDictionaryRepository dictionaryRepository;
	private final AttributeDictionaryEntryRepository dictionaryEntryRepository;

	public ProductDataInitializer(
		ProductRepository productRepository,
		CategoryRepository categoryRepository,
		AttributeDictionaryRepository dictionaryRepository,
		AttributeDictionaryEntryRepository dictionaryEntryRepository
	) {
		this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
		this.dictionaryRepository = dictionaryRepository;
		this.dictionaryEntryRepository = dictionaryEntryRepository;
	}

	@Override
	public void run(String... args) {
		if (productRepository.count() > 0) {
			return;
		}

		AttributeDictionary publisherDictionary = dictionaryRepository.save(
			new AttributeDictionary("Example book publishers")
		);
		dictionaryEntryRepository.saveAll(List.of(
			new AttributeDictionaryEntry(publisherDictionary, "Northstar Press"),
			new AttributeDictionaryEntry(publisherDictionary, "Cedar House"),
			new AttributeDictionaryEntry(publisherDictionary, "Harbor Books")
		));

		Category books = saveCategory(
			"Books",
			null,
			new AttributeSeed("isbn", "ISBN", AttributeType.TEXT),
			new AttributeSeed("average-page-count", "Average page count", AttributeType.NUMBER),
			new AttributeSeed("has-illustrations", "Has illustrations", AttributeType.BOOLEAN),
			new AttributeSeed(
				"word-count", "Word count", AttributeType.NUMBER, AttributeRequirement.REQUIRED, false
			),
			new AttributeSeed(
				"writing-team", "Writing team", AttributeType.TEXT, AttributeRequirement.REQUIRED_DRAFT, true
			),
			new AttributeSeed(
				"book-publisher",
				"Book publisher",
				AttributeType.DICTIONARY,
				AttributeRequirement.OPTIONAL,
				false,
				publisherDictionary
			)
		);
		Category literature = saveCategory(
			"Literature", books, new AttributeSeed("language", "Language", AttributeType.TEXT)
		);
		Category crime = saveCategory(
			"Crime", literature, new AttributeSeed("detective", "Detective", AttributeType.TEXT)
		);
		Category poetry = saveCategory(
			"Poetry", literature, new AttributeSeed("poetic-form", "Poetic form", AttributeType.TEXT)
		);
		Category reference = saveCategory(
			"Reference", books, new AttributeSeed("edition", "Edition", AttributeType.NUMBER)
		);

		Category electronics = saveCategory(
			"Electronics", null, new AttributeSeed("manufacturer", "Manufacturer", AttributeType.TEXT)
		);
		Category computers = saveCategory(
			"Computers", electronics, new AttributeSeed("processor", "Processor", AttributeType.TEXT)
		);
		Category laptops = saveCategory(
			"Laptops",
			computers,
			new AttributeSeed("screen-size", "Screen size", AttributeType.NUMBER),
			new AttributeSeed("touchscreen", "Touchscreen", AttributeType.BOOLEAN)
		);
		Category desktops = saveCategory(
			"Desktop computers", computers, new AttributeSeed("form-factor", "Form factor", AttributeType.TEXT)
		);
		Category audio = saveCategory(
			"Audio",
			electronics,
			new AttributeSeed("connectivity", "Connectivity", AttributeType.TEXT),
			new AttributeSeed("wireless", "Wireless", AttributeType.BOOLEAN)
		);

		List<Category> assignableCategories = List.of(crime, poetry, reference, laptops, desktops, audio);
		for (int index = 1; index <= 20; index++) {
			ProductStatus status = index % 3 == 0 ? ProductStatus.ACTIVE : ProductStatus.DRAFT;
			String ean = String.format("5900000000%03d", index);
			Category category = assignableCategories.get((index - 1) % assignableCategories.size());
			Product product = new Product(ean, "Example Product " + index, category, status);
			product.replaceAllAttributeValues(attributeValuesFor(category, status, index));
			productRepository.save(product);
		}
	}

	private Category saveCategory(
		String name,
		Category parent,
		AttributeSeed... attributes
	) {
		Category category = new Category(name, parent);
		for (AttributeSeed attribute : attributes) {
			category.addAttributeDefinition(new AttributeDefinition(
				category,
				attribute.code(),
				attribute.name(),
				attribute.type(),
				attribute.requirement(),
				attribute.multiValued(),
				attribute.dictionary()
			));
		}
		return categoryRepository.save(category);
	}

	private Map<AttributeDefinition, List<String>> attributeValuesFor(
		Category category,
		ProductStatus status,
		int productIndex
	) {
		Map<AttributeDefinition, List<String>> values = new LinkedHashMap<>();
		for (Category current = category; current != null; current = current.getParent()) {
			for (AttributeDefinition definition : current.getAttributeDefinitions()) {
				boolean includeValue = switch (definition.getRequirement()) {
					case REQUIRED -> status == ProductStatus.ACTIVE || productIndex % 2 == 0;
					case REQUIRED_DRAFT -> productIndex % 2 == 0;
					case OPTIONAL -> productIndex % 3 == 1;
				};
				if (includeValue) {
					values.put(definition, sampleValuesFor(definition));
				}
			}
		}
		return values;
	}

	private List<String> sampleValuesFor(AttributeDefinition definition) {
		int valueCount = definition.isMultiValued() ? 2 : 1;
		return switch (definition.getType()) {
			case TEXT -> IntStream.range(0, valueCount)
				.mapToObj(index -> "Example " + definition.getCode() + (index == 0 ? "" : " " + (index + 1)))
				.toList();
			case NUMBER -> valueCount == 1 ? List.of("1") : List.of("1", "2");
			case BOOLEAN -> valueCount == 1 ? List.of("true") : List.of("true", "false");
			case DICTIONARY -> {
				List<String> entries = dictionaryEntryRepository
					.findAllByDictionaryOrderByValueAsc(definition.getDictionary()).stream()
					.limit(valueCount)
					.map(AttributeDictionaryEntry::getValue)
					.toList();
				if (entries.isEmpty()) {
					throw new IllegalStateException(
						"Required dictionary has no entries: " + definition.getDictionary().getName()
					);
				}
				yield entries;
			}
		};
	}

	private record AttributeSeed(
		String code,
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued,
		AttributeDictionary dictionary
	) {
		private AttributeSeed(String code, String name, AttributeType type) {
			this(code, name, type, AttributeRequirement.OPTIONAL, false, null);
		}

		private AttributeSeed(
			String code,
			String name,
			AttributeType type,
			AttributeRequirement requirement,
			boolean multiValued
		) {
			this(code, name, type, requirement, multiValued, null);
		}
	}
}
