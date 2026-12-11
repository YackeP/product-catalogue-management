package com.example.product_management.utils;

import java.util.List;

import com.example.product_management.entity.Category;
import com.example.product_management.entity.Product;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.CategoryRepository;
import com.example.product_management.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class ProductDataInitializer implements CommandLineRunner {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;

	public ProductDataInitializer(ProductRepository productRepository, CategoryRepository categoryRepository) {
		this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
	}

	@Override
	public void run(String... args) {
		if (productRepository.count() > 0) {
			return;
		}

		Category books = categoryRepository.save(new Category("Books", null));
		Category literature = categoryRepository.save(new Category("Literature", books));
		Category crime = categoryRepository.save(new Category("Crime", literature));
		Category poetry = categoryRepository.save(new Category("Poetry", literature));
		Category reference = categoryRepository.save(new Category("Reference", books));

		Category electronics = categoryRepository.save(new Category("Electronics", null));
		Category computers = categoryRepository.save(new Category("Computers", electronics));
		Category laptops = categoryRepository.save(new Category("Laptops", computers));
		Category desktops = categoryRepository.save(new Category("Desktop computers", computers));
		Category audio = categoryRepository.save(new Category("Audio", electronics));

		List<Category> assignableCategories = List.of(crime, poetry, reference, laptops, desktops, audio);
		for (int index = 1; index <= 20; index++) {
			ProductStatus status = index % 3 == 0 ? ProductStatus.ACTIVE : ProductStatus.DRAFT;
			String ean = String.format("5900000000%03d", index);
			Category category = assignableCategories.get((index - 1) % assignableCategories.size());
			productRepository.save(new Product(ean, "Example Product " + index, category, status));
		}
	}
}
