package com.example.product_management.service;

import java.util.ArrayDeque;
import java.util.List;

import com.example.product_management.dto.CategoryPathDto;
import com.example.product_management.dto.ProductDto;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

	private final ProductRepository productRepository;

	public ProductService(ProductRepository productRepository) {
		this.productRepository = productRepository;
	}

	@Transactional(readOnly = true)
	public List<ProductDto> getAllProducts() {
		return productRepository.findAllByOrderByIdAsc().stream()
			.map(this::toDto)
			.toList();
	}

	private ProductDto toDto(Product product) {
		ArrayDeque<CategoryPathDto> categoryPath = new ArrayDeque<>();
		for (Category category = product.getCategory(); category != null; category = category.getParent()) {
			categoryPath.addFirst(new CategoryPathDto(category.getId(), category.getName()));
		}

		return new ProductDto(
			product.getId(),
			product.getEan(),
			product.getName(),
			product.getStatus(),
			product.getLastModifiedAt(),
			List.copyOf(categoryPath)
		);
	}
}
