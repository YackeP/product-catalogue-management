package com.example.product_management.dto;

import java.time.Instant;
import java.util.List;

import com.example.product_management.entity.ProductStatus;

public record ProductDetailDto(
	Long id,
	String ean,
	String name,
	ProductStatus status,
	Instant lastModifiedAt,
	List<CategoryPathDto> categories,
	List<ProductAttributeDto> attributes
) {
}
