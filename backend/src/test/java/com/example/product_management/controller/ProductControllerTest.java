package com.example.product_management.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ProductControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void getAllProductsReturnsSeededProducts() throws Exception {
		mockMvc.perform(get("/api/products"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(20)))
			.andExpect(jsonPath("$[0].categories", hasSize(3)))
			.andExpect(jsonPath("$[0].categories[0].name").value("Books"))
			.andExpect(jsonPath("$[0].categories[1].name").value("Literature"))
			.andExpect(jsonPath("$[0].categories[2].name").value("Crime"));
	}

	@Test
	void getCategoriesReturnsNestedTreeOfRootCategories() throws Exception {
		mockMvc.perform(get("/api/categories"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[0].name").value("Books"))
			.andExpect(jsonPath("$[0].children", hasSize(2)))
			.andExpect(jsonPath("$[0].children[0].name").value("Literature"))
			.andExpect(jsonPath("$[0].children[0].children[0].name").value("Crime"))
			.andExpect(jsonPath("$[0].children[1].children", hasSize(0)))
			.andExpect(jsonPath("$[1].name").value("Electronics"));
	}
}
