package com.example.product_management.controller;

import java.util.List;
import java.util.Objects;

import com.example.product_management.dto.ApiErrorDetailDto;
import com.example.product_management.dto.ApiErrorDto;
import com.example.product_management.exception.ApiValidationException;
import com.example.product_management.exception.ResourceNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ApiExceptionHandler {

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiErrorDto> handleNotFound(ResourceNotFoundException exception) {
		return response(HttpStatus.NOT_FOUND, "NOT_FOUND", exception.getMessage(), exception.getMessage());
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ApiErrorDto> handleInvalidRequest(IllegalArgumentException exception) {
		return response(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", exception.getMessage(), exception.getMessage());
	}

	@ExceptionHandler(IllegalStateException.class)
	public ResponseEntity<ApiErrorDto> handleConflict(IllegalStateException exception) {
		return response(HttpStatus.CONFLICT, "CONFLICT", exception.getMessage(), exception.getMessage());
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ApiErrorDto> handleDataConflict(DataIntegrityViolationException exception) {
		return response(
			HttpStatus.CONFLICT,
			"CONFLICT",
			"Request conflicts with existing data",
			"One or more values conflict with a stored constraint"
		);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ApiErrorDto> handleUnreadableRequest(HttpMessageNotReadableException exception) {
		return response(
			HttpStatus.BAD_REQUEST,
			"MALFORMED_REQUEST",
			"Request body is invalid",
			"Request body is malformed or contains values that do not match the endpoint schema"
		);
	}

	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ApiErrorDto> handleTypeMismatch(MethodArgumentTypeMismatchException exception) {
		return ResponseEntity.badRequest().body(new ApiErrorDto(
			"INVALID_REQUEST",
			"Request parameter is invalid",
			List.of(new ApiErrorDetailDto(exception.getName(), "Value has an invalid type"))
		));
	}

	@ExceptionHandler(ApiValidationException.class)
	public ResponseEntity<ApiErrorDto> handleValidation(ApiValidationException exception) {
		List<ApiErrorDetailDto> details = exception.getIssues().stream()
			.map(issue -> new ApiErrorDetailDto(issue.field(), issue.message()))
			.toList();
		return ResponseEntity.badRequest().body(new ApiErrorDto(
			"VALIDATION_FAILED", exception.getMessage(), details
		));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiErrorDto> handleBeanValidation(MethodArgumentNotValidException exception) {
		List<ApiErrorDetailDto> details = exception.getBindingResult().getFieldErrors().stream()
			.map(error -> new ApiErrorDetailDto(
				error.getField(),
				Objects.requireNonNullElse(error.getDefaultMessage(), "Invalid value")
			))
			.toList();
		if (details.isEmpty()) {
			details = exception.getBindingResult().getGlobalErrors().stream()
				.map(error -> new ApiErrorDetailDto(
					null,
					Objects.requireNonNullElse(error.getDefaultMessage(), "Request is invalid")
				))
				.toList();
		}
		if (details.isEmpty()) {
			details = List.of(new ApiErrorDetailDto(null, "Request validation failed"));
		}
		return ResponseEntity.badRequest().body(new ApiErrorDto(
			"VALIDATION_FAILED", "Request validation failed", details
		));
	}

	private ResponseEntity<ApiErrorDto> response(
		HttpStatus status,
		String code,
		String message,
		String detail
	) {
		return ResponseEntity.status(status).body(new ApiErrorDto(
			code,
			message,
			List.of(new ApiErrorDetailDto(null, detail))
		));
	}
}
