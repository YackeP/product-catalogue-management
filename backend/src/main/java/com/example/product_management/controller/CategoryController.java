package com.example.product_management.controller;

import java.util.List;

import com.example.product_management.dto.CategoryDto;
import com.example.product_management.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Categories", description = "Category catalogue operations")
public class CategoryController {

	private final CategoryService categoryService;

	public CategoryController(CategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@GetMapping
	@Operation(summary = "List categories as a nested tree")
	public List<CategoryDto> getCategoryTree() {
		return categoryService.getCategoryTree();
	}
}
