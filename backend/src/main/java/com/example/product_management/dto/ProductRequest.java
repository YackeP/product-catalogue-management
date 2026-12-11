package com.example.product_management.dto;

import java.util.List;
import java.util.Map;

import com.example.product_management.entity.ProductStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import org.jspecify.annotations.Nullable;

public record ProductRequest(
	@NotBlank @Pattern(regexp = "\\d{13}") String ean,
	@NotBlank String name,
	@NotNull Long categoryId,
	@Nullable @Schema(nullable = true) ProductStatus status,
	@Nullable @Schema(nullable = true)
	Map<@NotNull Long, @NotNull List<@NotBlank String>> attributeValues
) {
}
