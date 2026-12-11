package com.example.product_management.dto;

import java.util.List;

public record ApiErrorDto(String code, String message, List<ApiErrorDetailDto> details) {
}
