package com.example.product_management.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "categories")
public class Category {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String name;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "parent_id")
	private Category parent;

	@OneToMany(mappedBy = "parent")
	@OrderBy("name ASC")
	private List<Category> children = new ArrayList<>();

	@OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<AttributeDefinition> attributeDefinitions = new ArrayList<>();

	@OneToMany(mappedBy = "category")
	private List<Product> products = new ArrayList<>();

	protected Category() {
	}

	public Category(String name, Category parent) {
		this.name = name;
		this.parent = parent;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public Category getParent() {
		return parent;
	}

	public List<Category> getChildren() {
		return children;
	}

	public List<Product> getProducts() {
		return products;
	}

	public List<AttributeDefinition> getAttributeDefinitions() {
		return attributeDefinitions;
	}

	public void addAttributeDefinition(AttributeDefinition definition) {
		if (definition == null || definition.getCategory() != this) {
			throw new IllegalArgumentException("Attribute definition must belong to this category");
		}
		boolean duplicateCode = attributeDefinitions.stream()
			.anyMatch(existing -> existing.getCode().equalsIgnoreCase(definition.getCode()));
		if (duplicateCode) {
			throw new IllegalArgumentException("Attribute code already exists in this category");
		}
		attributeDefinitions.add(definition);
	}
}
