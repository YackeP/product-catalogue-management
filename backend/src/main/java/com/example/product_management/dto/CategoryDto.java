package com.example.product_management.dto;

import java.util.List;

public record CategoryDto(Long id, String name, List<CategoryDto> children) {
}
