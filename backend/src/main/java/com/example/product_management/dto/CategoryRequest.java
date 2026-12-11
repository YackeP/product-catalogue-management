package com.example.product_management.dto;

import java.util.List;

public record CategoryRequest(
	String name,
	Long parentId,
	List<CategoryAttributeDefinitionRequest> attributeDefinitions
) {
}
