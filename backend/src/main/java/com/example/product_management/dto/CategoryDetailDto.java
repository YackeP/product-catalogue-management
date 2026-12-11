package com.example.product_management.dto;

import java.util.List;

public record CategoryDetailDto(
	Long id,
	String name,
	Long parentId,
	List<CategorySummaryDto> children,
	List<AttributeDefinitionDto> attributeDefinitions
) {
}
