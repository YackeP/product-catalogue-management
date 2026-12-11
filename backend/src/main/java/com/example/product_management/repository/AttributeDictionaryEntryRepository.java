package com.example.product_management.repository;

import java.util.List;

import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeDictionaryEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttributeDictionaryEntryRepository extends JpaRepository<AttributeDictionaryEntry, Long> {

	boolean existsByDictionaryAndValue(AttributeDictionary dictionary, String value);

	List<AttributeDictionaryEntry> findAllByDictionaryOrderByValueAsc(AttributeDictionary dictionary);
}
