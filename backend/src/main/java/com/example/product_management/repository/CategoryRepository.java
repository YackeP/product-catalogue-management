package com.example.product_management.repository;

import java.util.List;

import com.example.product_management.entity.Category;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {

	@EntityGraph(attributePaths = "parent")
	List<Category> findAllByOrderByNameAsc();
}
