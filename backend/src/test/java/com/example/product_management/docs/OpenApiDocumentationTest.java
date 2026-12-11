package com.example.product_management.docs;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class OpenApiDocumentationTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void jsonDocumentDescribesProductsEndpoint() throws Exception {
		mockMvc.perform(get("/v3/api-docs"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.info.title").value("Product Catalogue API"))
			.andExpect(jsonPath("$.paths['/api/products'].get.summary").value("List all products"))
			.andExpect(jsonPath("$.components.schemas.ProductDto.properties.ean.type").value("string"))
			.andExpect(jsonPath("$.components.schemas.ProductDto.properties.categories.items['$ref']")
				.value("#/components/schemas/CategoryPathDto"))
			.andExpect(jsonPath("$.paths['/api/categories'].get.summary")
				.value("List categories as a nested tree"))
			.andExpect(jsonPath("$.components.schemas.CategoryDto.properties.children.items['$ref']")
				.value("#/components/schemas/CategoryDto"))
			.andExpect(jsonPath("$.openapi").value(startsWith("3.")));
	}

	@Test
	void yamlDocumentIsAvailable() throws Exception {
		mockMvc.perform(get("/v3/api-docs.yaml"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("openapi: 3.")))
			.andExpect(content().string(containsString("/api/products:")))
			.andExpect(content().string(containsString("/api/categories:")));
	}
}
