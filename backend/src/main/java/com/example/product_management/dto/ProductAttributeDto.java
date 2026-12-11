package com.example.product_management.dto;

import java.util.List;

import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;

public record ProductAttributeDto(
	Long definitionId,
	String code,
	String name,
	AttributeType type,
	AttributeRequirement requirement,
	boolean multiValued,
	Long dictionaryId,
	String dictionaryName,
	List<String> values
) {
}
