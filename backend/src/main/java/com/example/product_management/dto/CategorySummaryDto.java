package com.example.product_management.dto;

import java.util.Objects;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CategorySummaryDto(@NotNull Long id, @NotBlank String name) {
	public CategorySummaryDto {
		Objects.requireNonNull(id);
		Objects.requireNonNull(name);
	}
}
