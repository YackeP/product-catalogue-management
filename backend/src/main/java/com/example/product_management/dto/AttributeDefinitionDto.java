package com.example.product_management.dto;

import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;

public record AttributeDefinitionDto(
	Long id,
	String code,
	String name,
	AttributeType type,
	AttributeRequirement requirement,
	boolean multiValued,
	Long dictionaryId,
	String dictionaryName
) {
}
