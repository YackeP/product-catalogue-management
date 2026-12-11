package com.example.product_management.dto;

import java.util.List;
import java.util.Objects;

import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.jspecify.annotations.Nullable;

public record ProductAttributeDto(
	@NotNull Long definitionId,
	@NotBlank String code,
	@NotBlank String name,
	@NotNull AttributeType type,
	@NotNull AttributeRequirement requirement,
	boolean multiValued,
	@Nullable @Schema(nullable = true) Long dictionaryId,
	@Nullable @Schema(nullable = true) String dictionaryName,
	@NotNull List<@NotNull String> values
) {
	public ProductAttributeDto {
		Objects.requireNonNull(definitionId);
		Objects.requireNonNull(code);
		Objects.requireNonNull(name);
		Objects.requireNonNull(type);
		Objects.requireNonNull(requirement);
		if ((dictionaryId == null) != (dictionaryName == null)) {
			throw new IllegalArgumentException("Dictionary ID and name must either both be present or both be null");
		}
		values = List.copyOf(values);
	}
}
