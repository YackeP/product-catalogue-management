package com.example.product_management.service;

import com.example.product_management.entity.AttributeDictionary;
import com.example.product_management.entity.AttributeDictionaryEntry;
import com.example.product_management.repository.AttributeDictionaryEntryRepository;
import com.example.product_management.repository.AttributeDictionaryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttributeDictionaryService {

	private final AttributeDictionaryRepository dictionaryRepository;
	private final AttributeDictionaryEntryRepository entryRepository;

	public AttributeDictionaryService(
		AttributeDictionaryRepository dictionaryRepository,
		AttributeDictionaryEntryRepository entryRepository
	) {
		this.dictionaryRepository = dictionaryRepository;
		this.entryRepository = entryRepository;
	}

	@Transactional
	public AttributeDictionary createDictionary(String name) {
		if (name == null || name.isBlank()) {
			throw new IllegalArgumentException("Dictionary name must not be blank");
		}
		String normalizedName = name.trim();
		if (dictionaryRepository.existsByNameIgnoreCase(normalizedName)) {
			throw new IllegalArgumentException("Dictionary name already exists");
		}
		return dictionaryRepository.save(new AttributeDictionary(normalizedName));
	}

	@Transactional
	public AttributeDictionaryEntry addEntry(Long dictionaryId, String value) {
		AttributeDictionary dictionary = dictionaryRepository.findById(dictionaryId)
			.orElseThrow(() -> new IllegalArgumentException("Dictionary not found: " + dictionaryId));
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException("Dictionary entry must not be blank");
		}
		String normalizedValue = value.trim();
		if (entryRepository.existsByDictionaryAndValue(dictionary, normalizedValue)) {
			throw new IllegalArgumentException("Dictionary entry already exists");
		}
		return entryRepository.save(new AttributeDictionaryEntry(dictionary, normalizedValue));
	}
}
