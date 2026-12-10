package com.example.product_management.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 13)
	private String ean;

	@Column(nullable = false)
	private String name;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ProductStatus status;

	@Column(nullable = false)
	private Instant lastModifiedAt;

	protected Product() {
	}

	public Product(String ean, String name, ProductStatus status) {
		this.ean = ean;
		this.name = name;
		this.status = status;
	}

	@PrePersist
	@PreUpdate
	void updateLastModifiedAt() {
		lastModifiedAt = Instant.now();
	}

	public Long getId() {
		return id;
	}

	public String getEan() {
		return ean;
	}

	public String getName() {
		return name;
	}

	public ProductStatus getStatus() {
		return status;
	}

	public Instant getLastModifiedAt() {
		return lastModifiedAt;
	}
}
