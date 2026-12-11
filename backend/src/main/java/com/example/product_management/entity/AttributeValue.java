package com.example.product_management.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "attribute_values")
public class AttributeValue {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "product_id", nullable = false)
	private Product product;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "attribute_definition_id", nullable = false)
	private AttributeDefinition definition;

	@Column(name = "attribute_value", nullable = false, length = 1000)
	private String value;

	protected AttributeValue() {
	}

	AttributeValue(Product product, AttributeDefinition definition, String value) {
		this.product = product;
		this.definition = definition;
		this.value = normalizeValue(definition.getType(), value);
	}

	public static String normalizeValue(AttributeType type, String value) {
		if (type == null) {
			throw new IllegalArgumentException("Attribute type is required");
		}
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException("Attribute value must not be blank");
		}
		if (value.length() > 1000) {
			throw new IllegalArgumentException("Attribute value must not exceed 1000 characters");
		}

		return switch (type) {
			case TEXT -> value;
			case DICTIONARY -> value.trim();
			case NUMBER -> normalizeNumber(value);
			case BOOLEAN -> normalizeBoolean(value);
		};
	}

	private static String normalizeNumber(String value) {
		try {
			return new BigDecimal(value.trim()).stripTrailingZeros().toPlainString();
		} catch (NumberFormatException exception) {
			throw new IllegalArgumentException("Attribute value must be a valid number", exception);
		}
	}

	private static String normalizeBoolean(String value) {
		if ("true".equalsIgnoreCase(value.trim())) {
			return "true";
		}
		if ("false".equalsIgnoreCase(value.trim())) {
			return "false";
		}
		throw new IllegalArgumentException("Attribute value must be true or false");
	}

	public Long getId() {
		return id;
	}

	public Product getProduct() {
		return product;
	}

	public AttributeDefinition getDefinition() {
		return definition;
	}

	public String getValue() {
		return value;
	}
}
