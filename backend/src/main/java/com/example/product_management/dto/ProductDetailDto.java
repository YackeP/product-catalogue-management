package com.example.product_management.dto;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

import com.example.product_management.entity.ProductStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProductDetailDto(
	@NotNull Long id,
	@NotBlank String ean,
	@NotBlank String name,
	@NotNull ProductStatus status,
	@NotNull Instant lastModifiedAt,
	@NotNull List<@NotNull CategoryPathDto> categories,
	@NotNull List<@NotNull ProductAttributeDto> attributes
) {
	public ProductDetailDto {
		Objects.requireNonNull(id);
		Objects.requireNonNull(ean);
		Objects.requireNonNull(name);
		Objects.requireNonNull(status);
		Objects.requireNonNull(lastModifiedAt);
		categories = List.copyOf(categories);
		attributes = List.copyOf(attributes);
	}
}
