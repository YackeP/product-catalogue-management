package com.example.product_management.controller;

import java.util.List;

import com.example.product_management.dto.ApiErrorDto;
import com.example.product_management.dto.CategoryDetailDto;
import com.example.product_management.dto.CategoryDto;
import com.example.product_management.dto.CategoryRequest;
import com.example.product_management.service.CategoryService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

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

	@GetMapping("/{categoryId}")
	@Operation(summary = "Get category details")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Category details"),
		@ApiResponse(
			responseCode = "400",
			description = "Category ID is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Category not found",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public CategoryDetailDto getCategory(@PathVariable Long categoryId) {
		return categoryService.getCategory(categoryId);
	}

	@PostMapping
	@Operation(summary = "Add a category")
	@ApiResponses({
		@ApiResponse(responseCode = "201", description = "Category created"),
		@ApiResponse(
			responseCode = "400",
			description = "Category data is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Parent category or dictionary not found",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "409",
			description = "Category conflicts with stored data",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public ResponseEntity<CategoryDetailDto> addCategory(
		@Valid @RequestBody CategoryRequest request,
		UriComponentsBuilder uriBuilder
	) {
		CategoryDetailDto category = categoryService.addCategory(request);
		URI location = uriBuilder.path("/api/categories/{categoryId}").buildAndExpand(category.id()).toUri();
		return ResponseEntity.created(location).body(category);
	}

	@PutMapping("/{categoryId}")
	@Operation(
		summary = "Edit a category and its attribute definitions",
		description = "Definitions with IDs are updated; definitions without IDs are added. Omitted definitions are retained."
	)
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Category updated"),
		@ApiResponse(
			responseCode = "400",
			description = "Category data is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Category or attribute definition not found",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "409",
			description = "Category update conflicts with attribute requirements",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public CategoryDetailDto editCategory(
		@PathVariable Long categoryId,
		@Valid @RequestBody CategoryRequest request
	) {
		return categoryService.editCategory(categoryId, request);
	}
}
