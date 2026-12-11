package com.example.product_management.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;

import com.example.product_management.dto.CategoryAttributeDefinitionRequest;
import com.example.product_management.dto.CategoryRequest;
import com.example.product_management.dto.ProductRequest;
import com.example.product_management.entity.AttributeRequirement;
import com.example.product_management.entity.AttributeType;
import com.example.product_management.entity.Category;
import com.example.product_management.entity.ProductStatus;
import com.example.product_management.repository.CategoryRepository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CatalogueCrudControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@Autowired
	private CategoryRepository categoryRepository;

	@Test
	void categoryAndProductEndpointsSupportCreateReadUpdateAndDelete() throws Exception {
		CategoryRequest createCategory = new CategoryRequest(
			"API test category",
			null,
			List.of(new CategoryAttributeDefinitionRequest(
				null, "model", "Model", AttributeType.TEXT, AttributeRequirement.REQUIRED, false, null
			))
		);
		MvcResult categoryResult = mockMvc.perform(post("/api/categories")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(createCategory)))
			.andExpect(status().isCreated())
			.andExpect(header().exists("Location"))
			.andExpect(jsonPath("$.attributeDefinitions", hasSize(1)))
			.andExpect(jsonPath("$.attributeDefinitions[0].code").value("model"))
			.andReturn();
		JsonNode categoryJson = objectMapper.readTree(categoryResult.getResponse().getContentAsString());
		long categoryId = categoryJson.get("id").asLong();
		long definitionId = categoryJson.get("attributeDefinitions").get(0).get("id").asLong();

		mockMvc.perform(get("/api/categories/{categoryId}", categoryId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.name").value("API test category"))
			.andExpect(jsonPath("$.attributeDefinitions[0].requirement").value("REQUIRED"));

		CategoryRequest editCategory = new CategoryRequest(
			"Updated API test category",
			null,
			List.of(new CategoryAttributeDefinitionRequest(
				definitionId, null, "Updated model", AttributeType.TEXT,
				AttributeRequirement.REQUIRED, false, null
			))
		);
		mockMvc.perform(put("/api/categories/{categoryId}", categoryId)
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(editCategory)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.name").value("Updated API test category"))
			.andExpect(jsonPath("$.attributeDefinitions[0].name").value("Updated model"));

		ProductRequest createProduct = new ProductRequest(
			"9900000000002", "API test product", categoryId, ProductStatus.DRAFT,
			Map.of(definitionId, List.of("Model X"))
		);
		MvcResult productResult = mockMvc.perform(post("/api/products")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(createProduct)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.attributes[0].values[0]").value("Model X"))
			.andReturn();
		JsonNode productJson = objectMapper.readTree(productResult.getResponse().getContentAsString());
		long productId = productJson.get("id").asLong();

		MvcResult productListResult = mockMvc.perform(get("/api/products"))
			.andExpect(status().isOk())
			.andReturn();
		JsonNode productList = objectMapper.readTree(productListResult.getResponse().getContentAsString());
		JsonNode productSummary = null;
		for (JsonNode productNode : productList) {
			if (productNode.get("id").asLong() == productId) {
				productSummary = productNode;
				break;
			}
		}
		assertNotNull(productSummary);
		assertEquals(1, productSummary.get("requiredAttributesFilled").asInt());
		assertEquals(1, productSummary.get("requiredAttributesTotal").asInt());
		assertFalse(productSummary.has("attributes"));

		ProductRequest editProduct = new ProductRequest(
			"9900000000002", "Updated API test product", categoryId, ProductStatus.DRAFT,
			Map.of(definitionId, List.of("Model Y"))
		);
		mockMvc.perform(put("/api/products/{productId}", productId)
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(editProduct)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.name").value("Updated API test product"))
			.andExpect(jsonPath("$.attributes[0].values[0]").value("Model Y"));

		mockMvc.perform(delete("/api/products/{productId}", productId))
			.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/products/{productId}", productId))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.code").value("NOT_FOUND"))
			.andExpect(jsonPath("$.details[0].message").exists());
	}

	@Test
	void productListExposesOnlyRequiredAttributeCompleteness() throws Exception {
		mockMvc.perform(get("/api/products"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[0].requiredAttributesFilled").exists())
			.andExpect(jsonPath("$[0].requiredAttributesTotal").exists())
			.andExpect(jsonPath("$[0].attributes").doesNotExist());
	}

	@Test
	void beanValidationReturnsTheUnifiedErrorDtoWithFieldDetails() throws Exception {
		mockMvc.perform(post("/api/products")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "ean": "9900000000005",
					  "name": " ",
					  "categoryId": 1,
					  "status": "DRAFT",
					  "attributeValues": {}
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
			.andExpect(jsonPath("$.details[0].field").value("name"))
			.andExpect(jsonPath("$.details[0].message").exists());
	}

	@Test
	void invalidActiveProductCreationReturnsDetailedUnifiedError() throws Exception {
		Category category = categoryRepository.saveAndFlush(new Category("Required field category", null));
		CategoryRequest updateCategory = new CategoryRequest(
			category.getName(),
			null,
			List.of(new CategoryAttributeDefinitionRequest(
				null, "serial", "Serial number", AttributeType.TEXT, AttributeRequirement.REQUIRED, false, null
			))
		);
		MvcResult categoryResult = mockMvc.perform(put("/api/categories/{categoryId}", category.getId())
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(updateCategory)))
			.andExpect(status().isOk())
			.andReturn();
		long definitionId = objectMapper.readTree(categoryResult.getResponse().getContentAsString())
			.get("attributeDefinitions").get(0).get("id").asLong();

		ProductRequest draftProduct = new ProductRequest(
			"9900000000003", "Incomplete product", category.getId(), ProductStatus.DRAFT, Map.of()
		);
		MvcResult productResult = mockMvc.perform(post("/api/products")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(draftProduct)))
			.andExpect(status().isCreated())
			.andReturn();
		long productId = objectMapper.readTree(productResult.getResponse().getContentAsString())
			.get("id").asLong();

		ProductRequest invalidActiveProduct = new ProductRequest(
			"9900000000003", "Incomplete product", category.getId(), ProductStatus.ACTIVE, Map.of()
		);
		mockMvc.perform(put("/api/products/{productId}", productId)
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(invalidActiveProduct)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
			.andExpect(jsonPath("$.message").exists())
			.andExpect(jsonPath("$.details", hasSize(1)))
			.andExpect(jsonPath("$.details[0].field").value("attributeValues." + definitionId))
			.andExpect(jsonPath("$.details[0].message").value("Required attribute 'serial' must have a value"));
	}

	@Test
	void movingCategoryCannotMakeItsActiveProductsIncomplete() throws Exception {
		CategoryRequest sourceRequest = new CategoryRequest("Move source", null, null);
		MvcResult sourceResult = mockMvc.perform(post("/api/categories")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(sourceRequest)))
			.andExpect(status().isCreated())
			.andReturn();
		long sourceId = objectMapper.readTree(sourceResult.getResponse().getContentAsString())
			.get("id").asLong();

		CategoryRequest targetRequest = new CategoryRequest(
			"Move target",
			null,
			List.of(new CategoryAttributeDefinitionRequest(
				null, "target-code", "Target requirement",
				AttributeType.TEXT, AttributeRequirement.REQUIRED, false, null
			))
		);
		MvcResult targetResult = mockMvc.perform(post("/api/categories")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(targetRequest)))
			.andExpect(status().isCreated())
			.andReturn();
		JsonNode targetJson = objectMapper.readTree(targetResult.getResponse().getContentAsString());
		long targetId = targetJson.get("id").asLong();
		long targetDefinitionId = targetJson.get("attributeDefinitions").get(0).get("id").asLong();

		ProductRequest activeProduct = new ProductRequest(
			"9900000000004", "Product to protect", sourceId, ProductStatus.ACTIVE, Map.of()
		);
		MvcResult productResult = mockMvc.perform(post("/api/products")
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(activeProduct)))
			.andExpect(status().isCreated())
			.andReturn();
		long productId = objectMapper.readTree(productResult.getResponse().getContentAsString())
			.get("id").asLong();

		CategoryRequest moveRequest = new CategoryRequest("Move source", targetId, null);
		mockMvc.perform(put("/api/categories/{categoryId}", sourceId)
				.contentType(MediaType.APPLICATION_JSON)
				.content(objectMapper.writeValueAsString(moveRequest)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
			.andExpect(jsonPath("$.details[0].field")
				.value("products." + productId + ".attributeValues." + targetDefinitionId));
	}
}
