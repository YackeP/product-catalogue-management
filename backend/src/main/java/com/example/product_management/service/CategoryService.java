package com.example.product_management.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.example.product_management.dto.CategoryDto;
import com.example.product_management.entity.Category;
import com.example.product_management.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

	private final CategoryRepository categoryRepository;

	public CategoryService(CategoryRepository categoryRepository) {
		this.categoryRepository = categoryRepository;
	}

	@Transactional(readOnly = true)
	public List<CategoryDto> getCategoryTree() {
		List<Category> categories = categoryRepository.findAllByOrderByNameAsc();
		List<Category> roots = new ArrayList<>();
		Map<Long, List<Category>> childrenByParentId = new HashMap<>();

		for (Category category : categories) {
			Category parent = category.getParent();
			if (parent == null) {
				roots.add(category);
			} else {
				childrenByParentId.computeIfAbsent(parent.getId(), ignored -> new ArrayList<>()).add(category);
			}
		}

		return roots.stream()
			.map(root -> toDto(root, childrenByParentId))
			.toList();
	}

	private CategoryDto toDto(Category category, Map<Long, List<Category>> childrenByParentId) {
		List<CategoryDto> children = childrenByParentId
			.getOrDefault(category.getId(), List.of())
			.stream()
			.map(child -> toDto(child, childrenByParentId))
			.toList();

		return new CategoryDto(category.getId(), category.getName(), children);
	}
}
