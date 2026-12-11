package com.example.product_management.dto;

import java.util.Objects;

import jakarta.validation.constraints.NotBlank;
import org.jspecify.annotations.Nullable;
import io.swagger.v3.oas.annotations.media.Schema;

public record ApiErrorDetailDto(
	@Nullable @Schema(nullable = true) String field,
	@NotBlank String message
) {
	public ApiErrorDetailDto {
		Objects.requireNonNull(message);
	}
}
