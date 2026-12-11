package com.example.product_management.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
	name = "attribute_dictionary_entries",
	uniqueConstraints = @UniqueConstraint(columnNames = {"dictionary_id", "entry_value"})
)
public class AttributeDictionaryEntry {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "dictionary_id", nullable = false)
	private AttributeDictionary dictionary;

	@Column(name = "entry_value", nullable = false, length = 1000)
	private String value;

	protected AttributeDictionaryEntry() {
	}

	public AttributeDictionaryEntry(AttributeDictionary dictionary, String value) {
		if (dictionary == null) {
			throw new IllegalArgumentException("Dictionary is required");
		}
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException("Dictionary entry must not be blank");
		}
		String normalizedValue = value.trim();
		if (normalizedValue.length() > 1000) {
			throw new IllegalArgumentException("Dictionary entry must not exceed 1000 characters");
		}
		this.dictionary = dictionary;
		this.value = normalizedValue;
	}

	public Long getId() {
		return id;
	}

	public AttributeDictionary getDictionary() {
		return dictionary;
	}

	public String getValue() {
		return value;
	}
}
