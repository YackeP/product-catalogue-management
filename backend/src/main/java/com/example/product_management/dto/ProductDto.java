package com.example.product_management.dto;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

import com.example.product_management.entity.ProductStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProductDto(
	@NotNull Long id,
	@NotBlank String ean,
	@NotBlank String name,
	@NotNull ProductStatus status,
	@NotNull Instant lastModifiedAt,
	@NotNull List<@NotNull CategoryPathDto> categories,
	int requiredAttributesFilled,
	int requiredAttributesTotal
) {
	public ProductDto {
		Objects.requireNonNull(id);
		Objects.requireNonNull(ean);
		Objects.requireNonNull(name);
		Objects.requireNonNull(status);
		Objects.requireNonNull(lastModifiedAt);
		categories = List.copyOf(categories);
		if (requiredAttributesFilled < 0
			|| requiredAttributesTotal < 0
			|| requiredAttributesFilled > requiredAttributesTotal) {
			throw new IllegalArgumentException("Required-attribute counts are inconsistent");
		}
	}
}
