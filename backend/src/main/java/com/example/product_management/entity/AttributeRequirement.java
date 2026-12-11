package com.example.product_management.entity;

public enum AttributeRequirement {
	OPTIONAL,
	REQUIRED_DRAFT,
	REQUIRED;

	public boolean isRequired() {
		return this != OPTIONAL;
	}
}
