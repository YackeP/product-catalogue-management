package com.example.product_management.dto;

import java.util.List;
import java.util.Objects;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.jspecify.annotations.Nullable;

public record CategoryDetailDto(
	@NotNull Long id,
	@NotBlank String name,
	@Nullable @Schema(nullable = true) Long parentId,
	@NotNull List<@NotNull CategorySummaryDto> children,
	@NotNull List<@NotNull AttributeDefinitionDto> attributeDefinitions
) {
	public CategoryDetailDto {
		Objects.requireNonNull(id);
		Objects.requireNonNull(name);
		children = List.copyOf(children);
		attributeDefinitions = List.copyOf(attributeDefinitions);
	}
}
