package com.example.product_management.repository;

import com.example.product_management.entity.AttributeDictionary;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttributeDictionaryRepository extends JpaRepository<AttributeDictionary, Long> {

	boolean existsByNameIgnoreCase(String name);
}
