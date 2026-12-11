package com.example.product_management.repository;

import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttributeDefinitionRepository extends JpaRepository<AttributeDefinition, Long> {

	boolean existsByDictionary(AttributeDictionary dictionary);

	boolean existsByDictionaryAndIdNot(AttributeDictionary dictionary, Long id);
}
