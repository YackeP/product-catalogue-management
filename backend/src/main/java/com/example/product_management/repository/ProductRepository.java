package com.example.product_management.repository;

import java.util.List;

import com.example.product_management.entity.Product;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.ProductStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

	List<Product> findAllByOrderByIdAsc();

	boolean existsByEan(String ean);

	boolean existsByEanAndIdNot(String ean, Long id);

	boolean existsByCategoryIn(List<Category> categories);

	List<Product> findAllByCategoryInAndStatus(List<Category> categories, ProductStatus status);
}
