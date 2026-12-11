package com.example.product_management.dto;

import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.jspecify.annotations.Nullable;

public record CategoryAttributeDefinitionRequest(
	@Nullable @Schema(nullable = true) Long id,
	@Nullable @Schema(nullable = true) String code,
	@NotBlank String name,
	@NotNull AttributeType type,
	@NotNull AttributeRequirement requirement,
	boolean multiValued,
	@Nullable @Schema(nullable = true) Long dictionaryId
) {
}
