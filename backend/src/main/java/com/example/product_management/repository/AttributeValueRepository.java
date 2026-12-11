package com.example.product_management.repository;

import java.util.List;

import com.example.product_management.entity.AttributeDefinition;
import com.example.product_management.entity.AttributeValue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttributeValueRepository extends JpaRepository<AttributeValue, Long> {

	List<AttributeValue> findAllByDefinition(AttributeDefinition definition);
}
