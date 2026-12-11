package com.example.product_management.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "attribute_dictionaries")
public class AttributeDictionary {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 200)
	private String name;

	protected AttributeDictionary() {
	}

	public AttributeDictionary(String name) {
		if (name == null || name.isBlank()) {
			throw new IllegalArgumentException("Dictionary name must not be blank");
		}
		String normalizedName = name.trim();
		if (normalizedName.length() > 200) {
			throw new IllegalArgumentException("Dictionary name must not exceed 200 characters");
		}
		this.name = normalizedName;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}
}
