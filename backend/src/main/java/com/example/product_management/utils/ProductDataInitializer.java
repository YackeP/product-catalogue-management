package com.example.product_management.utils;

import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class ProductDataInitializer implements CommandLineRunner {

	private final ProductRepository productRepository;

	public ProductDataInitializer(ProductRepository productRepository) {
		this.productRepository = productRepository;
	}

	@Override
	public void run(String... args) {
		if (productRepository.count() > 0) {
			return;
		}

		for (int index = 1; index <= 20; index++) {
			ProductStatus status = index % 3 == 0 ? ProductStatus.ACTIVE : ProductStatus.DRAFT;
			String ean = String.format("5900000000%03d", index);
			productRepository.save(new Product(ean, "Example Product " + index, status));
		}
	}
}
