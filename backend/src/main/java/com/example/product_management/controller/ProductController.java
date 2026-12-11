package com.example.product_management.controller;

import java.util.List;

import com.example.product_management.dto.ApiErrorDto;
import com.example.product_management.dto.ProductDetailDto;
import com.example.product_management.dto.ProductDto;
import com.example.product_management.dto.ProductRequest;
import com.example.product_management.service.ProductService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products", description = "Product catalogue operations")
public class ProductController {

	private final ProductService productService;

	public ProductController(ProductService productService) {
		this.productService = productService;
	}

	@GetMapping
	@Operation(summary = "List all products")
	public List<ProductDto> getAllProducts() {
		return productService.getAllProducts();
	}

	@GetMapping("/{productId}")
	@Operation(summary = "Get product details")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Product details"),
		@ApiResponse(
			responseCode = "400",
			description = "Product ID is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Product not found",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public ProductDetailDto getProduct(@PathVariable Long productId) {
		return productService.getProduct(productId);
	}

	@PostMapping
	@Operation(
		summary = "Add a product",
		description = "A missing status defaults to DRAFT. Attribute values are keyed by attribute definition ID."
	)
	@ApiResponses({
		@ApiResponse(responseCode = "201", description = "Product created"),
		@ApiResponse(
			responseCode = "400",
			description = "Product data is invalid",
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
			description = "Product conflicts with stored data",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public ResponseEntity<ProductDetailDto> addProduct(
		@Valid @RequestBody ProductRequest request,
		UriComponentsBuilder uriBuilder
	) {
		ProductDetailDto product = productService.addProduct(request);
		URI location = uriBuilder.path("/api/products/{productId}").buildAndExpand(product.id()).toUri();
		return ResponseEntity.created(location).body(product);
	}

	@PutMapping("/{productId}")
	@Operation(
		summary = "Edit a product",
		description = "Replaces the product fields and all attribute values. Attribute values are keyed by definition ID."
	)
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Product updated"),
		@ApiResponse(
			responseCode = "400",
			description = "Product data is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Product, category, or attribute definition not found",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "409",
			description = "Product conflicts with stored data",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		)
	})
	public ProductDetailDto editProduct(
		@PathVariable Long productId,
		@Valid @RequestBody ProductRequest request
	) {
		return productService.editProduct(productId, request);
	}

	@DeleteMapping("/{productId}")
	@Operation(summary = "Delete a product")
	@ApiResponses({
		@ApiResponse(responseCode = "204", description = "Product deleted"),
		@ApiResponse(
			responseCode = "400",
			description = "Product ID is invalid",
			content = @Content(
				mediaType = "application/json",
				schema = @Schema(implementation = ApiErrorDto.class)
			)
		),
		@ApiResponse(
			responseCode = "404",
			description = "Product not found",
			content = @Content(schema = @Schema(implementation = ApiErrorDto.class))
		)
	})
	public ResponseEntity<Void> deleteProduct(@PathVariable Long productId) {
		productService.deleteProduct(productId);
		return ResponseEntity.noContent().build();
	}
}
