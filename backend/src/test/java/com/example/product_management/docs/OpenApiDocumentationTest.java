package com.example.product_management.docs;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItems;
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
			.andExpect(jsonPath("$.components.schemas.ProductDto.properties.requiredAttributesFilled.type")
				.value("integer"))
			.andExpect(jsonPath("$.components.schemas.ProductDto.properties.requiredAttributesTotal.type")
				.value("integer"))
			.andExpect(jsonPath("$.components.schemas.ProductDto.required")
				.value(hasItems("id", "ean", "name", "status", "lastModifiedAt", "categories")))
			.andExpect(jsonPath("$.components.schemas.ApiErrorDto.properties.code.type").value("string"))
			.andExpect(jsonPath("$.components.schemas.ApiErrorDto.required")
				.value(hasItems("code", "message", "details")))
			.andExpect(jsonPath("$.components.schemas.ApiErrorDto.properties.details.items['$ref']")
				.value("#/components/schemas/ApiErrorDetailDto"))
			.andExpect(jsonPath("$.components.schemas.ApiErrorDetailDto.properties.field.type[1]").value("null"))
			.andExpect(jsonPath("$.components.schemas.ProductRequest.properties.status.type[1]").value("null"))
			.andExpect(jsonPath("$.components.schemas.ProductDto.properties.categories.items['$ref']")
				.value("#/components/schemas/CategoryPathDto"))
			.andExpect(jsonPath("$.paths['/api/products/{productId}'].put.responses.400.content")
				.exists())
			.andExpect(jsonPath(
				"$.paths['/api/products/{productId}'].put.responses.400.content['application/json'].schema['$ref']"
			).value("#/components/schemas/ApiErrorDto"))
			.andExpect(jsonPath("$.paths['/api/categories'].get.summary")
				.value("List categories as a nested tree"))
			.andExpect(jsonPath("$.components.schemas.CategoryDto.properties.children.items['$ref']")
				.value("#/components/schemas/CategoryDto"))
			.andExpect(jsonPath("$.paths['/api/categories/{categoryId}'].get").exists())
			.andExpect(jsonPath("$.paths['/api/categories'].post").exists())
			.andExpect(jsonPath("$.paths['/api/categories/{categoryId}'].put").exists())
			.andExpect(jsonPath("$.paths['/api/products/{productId}'].get").exists())
			.andExpect(jsonPath("$.paths['/api/products'].post").exists())
			.andExpect(jsonPath("$.paths['/api/products/{productId}'].delete").exists())
			.andExpect(jsonPath("$.openapi").value(startsWith("3.")));
	}

	@Test
	void yamlDocumentIsAvailable() throws Exception {
		mockMvc.perform(get("/v3/api-docs.yaml"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("openapi: 3.")))
			.andExpect(content().string(containsString("/api/products:")))
			.andExpect(content().string(containsString("/api/categories:")))
			.andExpect(content().string(containsString("ApiErrorDto")))
			.andExpect(content().string(containsString("requiredAttributesTotal")));
	}
}
