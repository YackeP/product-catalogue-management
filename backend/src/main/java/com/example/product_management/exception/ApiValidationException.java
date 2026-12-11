package com.example.product_management.exception;

import java.util.List;

public class ApiValidationException extends RuntimeException {

	private final List<ValidationIssue> issues;

	public ApiValidationException(String message, List<ValidationIssue> issues) {
		super(message);
		this.issues = List.copyOf(issues);
	}

	public List<ValidationIssue> getIssues() {
		return issues;
	}
}
