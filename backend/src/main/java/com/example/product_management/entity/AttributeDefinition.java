package com.example.product_management.entity;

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
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
	name = "attribute_definitions",
	uniqueConstraints = @UniqueConstraint(columnNames = {"category_id", "code"})
)
public class AttributeDefinition {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "category_id", nullable = false)
	private Category category;

	@Column(nullable = false, length = 100, updatable = false)
	private String code;

	@Column(nullable = false, length = 200)
	private String name;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private AttributeType type;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private AttributeRequirement requirement;

	@Column(nullable = false)
	private boolean multiValued;

	protected AttributeDefinition() {
	}

	public AttributeDefinition(
		Category category,
		String code,
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued
	) {
		if (category == null) {
			throw new IllegalArgumentException("Category is required");
		}
		this.category = category;
		this.code = validateText(code, "Attribute code", 100);
		update(name, type, requirement, multiValued);
	}

	public void update(
		String name,
		AttributeType type,
		AttributeRequirement requirement,
		boolean multiValued
	) {
		String normalizedName = validateText(name, "Attribute name", 200);
		if (type == null) {
			throw new IllegalArgumentException("Attribute type is required");
		}
		if (requirement == null) {
			throw new IllegalArgumentException("Attribute requirement is required");
		}
		this.name = normalizedName;
		this.type = type;
		this.requirement = requirement;
		this.multiValued = multiValued;
	}

	private static String validateText(String value, String label, int maxLength) {
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException(label + " must not be blank");
		}
		String normalized = value.trim();
		if (normalized.length() > maxLength) {
			throw new IllegalArgumentException(label + " must not exceed " + maxLength + " characters");
		}
		return normalized;
	}

	public Long getId() {
		return id;
	}

	public Category getCategory() {
		return category;
	}

	public String getCode() {
		return code;
	}

	public String getName() {
		return name;
	}

	public AttributeType getType() {
		return type;
	}

	public AttributeRequirement getRequirement() {
		return requirement;
	}

	public boolean isMultiValued() {
		return multiValued;
	}
}
