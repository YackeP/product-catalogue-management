package com.example.product_management.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 13)
	private String ean;

	@Column(nullable = false)
	private String name;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "category_id", nullable = false)
	private Category category;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ProductStatus status;

	@Column(nullable = false)
	private Instant lastModifiedAt;

	@OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<AttributeValue> attributeValues = new ArrayList<>();

	protected Product() {
	}

	public Product(String ean, String name, Category category, ProductStatus status) {
		updateDetails(ean, name, category, status);
	}

	public void updateDetails(String ean, String name, Category category, ProductStatus status) {
		if (ean == null || !ean.matches("\\d{13}")) {
			throw new IllegalArgumentException("EAN must contain exactly 13 digits");
		}
		if (name == null || name.isBlank()) {
			throw new IllegalArgumentException("Product name must not be blank");
		}
		if (category == null) {
			throw new IllegalArgumentException("Product category is required");
		}
		if (status == null) {
			throw new IllegalArgumentException("Product status is required");
		}
		this.ean = ean;
		this.name = name.trim();
		this.category = category;
		this.status = status;
	}

	@PrePersist
	@PreUpdate
	void updateLastModifiedAt() {
		lastModifiedAt = Instant.now();
	}

	public Long getId() {
		return id;
	}

	public String getEan() {
		return ean;
	}

	public String getName() {
		return name;
	}

	public Category getCategory() {
		return category;
	}

	public ProductStatus getStatus() {
		return status;
	}

	public Instant getLastModifiedAt() {
		return lastModifiedAt;
	}

	public List<AttributeValue> getAttributeValues() {
		return attributeValues;
	}

	public void replaceAttributeValues(Map<AttributeDefinition, List<String>> replacements) {
		List<AttributeValue> replacementValues = createAttributeValues(replacements);
		attributeValues.removeIf(existing ->
			replacements.keySet().stream().anyMatch(definition -> sameDefinition(existing.getDefinition(), definition))
		);
		attributeValues.addAll(replacementValues);
	}

	public void replaceAllAttributeValues(Map<AttributeDefinition, List<String>> replacements) {
		List<AttributeValue> replacementValues = createAttributeValues(replacements);
		attributeValues.clear();
		attributeValues.addAll(replacementValues);
	}

	private List<AttributeValue> createAttributeValues(Map<AttributeDefinition, List<String>> replacements) {
		if (replacements == null) {
			throw new IllegalArgumentException("Attribute value updates are required");
		}

		List<AttributeValue> replacementValues = new ArrayList<>();
		for (Map.Entry<AttributeDefinition, List<String>> replacement : replacements.entrySet()) {
			AttributeDefinition definition = replacement.getKey();
			List<String> values = replacement.getValue();
			if (definition == null || !isApplicable(definition)) {
				throw new IllegalArgumentException("Attribute definition does not apply to this product");
			}
			if (values == null) {
				throw new IllegalArgumentException("Attribute values must not be null");
			}
			if (!definition.isMultiValued() && values.size() > 1) {
				throw new IllegalArgumentException("Attribute accepts only one value: " + definition.getCode());
			}

			Set<String> distinctValues = new HashSet<>();
			for (String value : values) {
				AttributeValue attributeValue = new AttributeValue(this, definition, value);
				if (!distinctValues.add(attributeValue.getValue())) {
					throw new IllegalArgumentException("Duplicate value for attribute: " + definition.getCode());
				}
				replacementValues.add(attributeValue);
			}
		}

		return replacementValues;
	}

	public List<AttributeDefinition> missingRequiredAttributes() {
		return missingRequiredAttributes(false);
	}

	public List<AttributeDefinition> missingRequiredAttributes(boolean includeRequiredDraft) {
		List<AttributeDefinition> missing = new ArrayList<>();
		for (Category current = category; current != null; current = current.getParent()) {
			for (AttributeDefinition definition : current.getAttributeDefinitions()) {
				if ((definition.getRequirement() == AttributeRequirement.REQUIRED
					|| (includeRequiredDraft && definition.getRequirement() == AttributeRequirement.REQUIRED_DRAFT))
					&& attributeValues.stream().noneMatch(value -> sameDefinition(value.getDefinition(), definition))) {
					missing.add(definition);
				}
			}
		}
		return List.copyOf(missing);
	}

	public List<AttributeDefinition> missingRequiredDraftAttributes() {
		List<AttributeDefinition> missing = new ArrayList<>();
		for (Category current = category; current != null; current = current.getParent()) {
			for (AttributeDefinition definition : current.getAttributeDefinitions()) {
				if (definition.getRequirement() == AttributeRequirement.REQUIRED_DRAFT
					&& attributeValues.stream().noneMatch(value -> sameDefinition(value.getDefinition(), definition))) {
					missing.add(definition);
				}
			}
		}
		return List.copyOf(missing);
	}

	private boolean isApplicable(AttributeDefinition definition) {
		for (Category current = category; current != null; current = current.getParent()) {
			if (current == definition.getCategory()
				|| (current.getId() != null && current.getId().equals(definition.getCategory().getId()))) {
				return true;
			}
		}
		return false;
	}

	private static boolean sameDefinition(AttributeDefinition left, AttributeDefinition right) {
		return left == right || (left.getId() != null && left.getId().equals(right.getId()));
	}
}
