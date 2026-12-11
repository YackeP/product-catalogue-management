package com.example.product_management.dto;

import java.util.List;
import java.util.Map;

import com.example.product_management.entity.ProductStatus;

public record ProductRequest(
	String ean,
	String name,
	Long categoryId,
	ProductStatus status,
	Map<Long, List<String>> attributeValues
) {
}
