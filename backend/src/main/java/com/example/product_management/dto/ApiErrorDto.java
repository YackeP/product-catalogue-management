package com.example.product_management.dto;

import java.util.List;
import java.util.Objects;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ApiErrorDto(
	@NotBlank String code,
	@NotBlank String message,
	@NotNull List<@NotNull ApiErrorDetailDto> details
) {
	public ApiErrorDto {
		Objects.requireNonNull(code);
		Objects.requireNonNull(message);
		details = List.copyOf(details);
	}
}
