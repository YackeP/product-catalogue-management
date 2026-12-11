package com.example.product_management.dto;

import java.util.List;
import java.util.Objects;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CategoryDto(
	@NotNull Long id,
	@NotBlank String name,
	@NotNull List<@NotNull CategoryDto> children
) {
	public CategoryDto {
		Objects.requireNonNull(id);
		Objects.requireNonNull(name);
		children = List.copyOf(children);
	}
}
