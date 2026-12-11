package com.example.product_management.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.jspecify.annotations.Nullable;

public record CategoryRequest(
	@NotBlank String name,
	@Nullable @Schema(nullable = true) Long parentId,
	@Nullable @Schema(nullable = true) List<@NotNull @Valid CategoryAttributeDefinitionRequest> attributeDefinitions
) {
	public CategoryRequest {
		if (attributeDefinitions != null) {
			attributeDefinitions = List.copyOf(attributeDefinitions);
		}
	}
}
