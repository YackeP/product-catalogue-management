import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProductQueryKey } from "../gen/hooks";
import { navigateMock } from "../test/navigationMock";
import { server } from "../test/server";
import { renderWithProviders } from "../test/render";
import ProductForm from "./ProductForm";

const api = "http://localhost:3000";

const categories = [{ id: 1, name: "Books", children: [] }];

function installCategoryDetails(requirement: "OPTIONAL" | "REQUIRED") {
  server.use(
    http.get(`${api}/api/categories/1`, () =>
      HttpResponse.json({
        id: 1,
        name: "Books",
        parentId: null,
        children: [],
        attributeDefinitions: [
          {
            id: 42,
            code: "author",
            name: "Author",
            type: "TEXT",
            requirement,
            multiValued: false,
          },
        ],
      }),
    ),
  );
}

describe("ProductForm", () => {
  beforeEach(() => {
    server.use(
      http.get(`${api}/api/categories`, () =>
        HttpResponse.json(categories),
      ),
    );
  });

  it("shows activation-required attributes inline and blocks the request", async () => {
    const submitProduct = vi.fn();
    installCategoryDetails("REQUIRED");
    server.use(
      http.post(`${api}/api/products`, async ({ request }) => {
        submitProduct(await request.json());
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<ProductForm />);

    await user.type(screen.getByLabelText("Name"), "A novel");
    await user.type(screen.getByLabelText("EAN"), "1234567890123");
    await user.selectOptions(screen.getByLabelText("Category"), "1");
    expect(await screen.findByLabelText(/Author/)).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Status"), "ACTIVE");

    expect(
      await screen.findByText(
        "Author is required to set the product to Active.",
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText(/Author/).getAttribute("aria-invalid")).toBe(
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Create product" }));

    expect(submitProduct).not.toHaveBeenCalled();
  });

  it("maps an unrecognized backend attribute path to the field named in its message", async () => {
    const submitProduct = vi.fn();
    const serverMessage = "Required attribute 'author' must have a value";
    installCategoryDetails("OPTIONAL");
    server.use(
      http.post(`${api}/api/products`, async ({ request }) => {
        submitProduct(await request.json());
        return HttpResponse.json(
          {
            code: "VALIDATION_ERROR",
            message: "Product validation failed.",
            details: [
              {
                field: "attributeValues.999",
                message: serverMessage,
              },
            ],
          },
          { status: 400 },
        );
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<ProductForm />);

    await user.type(screen.getByLabelText("Name"), "A novel");
    await user.type(screen.getByLabelText("EAN"), "1234567890123");
    await user.selectOptions(screen.getByLabelText("Category"), "1");
    expect(await screen.findByLabelText(/Author/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Create product" }));

    await waitFor(() => expect(submitProduct).toHaveBeenCalled());
    expect(await screen.findByText(serverMessage)).toBeTruthy();
    expect(screen.getByLabelText(/Author/).getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(submitProduct).toHaveBeenCalledWith(
      expect.objectContaining({ categoryId: 1, name: "A novel" }),
    );
  });

  it("defaults missing existing attribute values and returns to product details after saving", async () => {
    const saveProduct = vi.fn();
    const loadProduct = vi.fn();
    const product = {
      id: 7,
      ean: "1234567890123",
      name: "A novel",
      status: "DRAFT",
      lastModifiedAt: "2026-01-01T00:00:00Z",
      categories: [{ id: 1, name: "Books" }],
      attributes: [
        {
          definitionId: 42,
          code: "author",
          name: "Author",
          type: "TEXT",
          requirement: "OPTIONAL",
          multiValued: false,
        },
      ],
    };
    server.use(
      http.get(`${api}/api/products/7`, () => {
        loadProduct();
        return HttpResponse.json(product);
      }),
      http.put(`${api}/api/products/7`, async ({ request }) => {
        saveProduct(await request.json());
        return HttpResponse.json({
          ...product,
          name: "Updated novel",
          attributes: [{ ...product.attributes[0], values: [] }],
        });
      }),
    );
    const user = userEvent.setup();
    const { queryClient } = renderWithProviders(
      <ProductForm productId="7" />,
    );

    await waitFor(() => expect(loadProduct).toHaveBeenCalled());
    await waitFor(() =>
      expect(
        queryClient.getQueryData(
          getProductQueryKey({ path: { productId: 7 } }),
        ),
      ).toEqual(expect.objectContaining({ name: "A novel" })),
    );
    await screen.findByDisplayValue("A novel");
    const nameInput = await screen.findByLabelText("Name");
    const authorInput = await screen.findByLabelText(/Author/);
    expect((authorInput as HTMLInputElement).value).toBe("");
    await user.clear(nameInput);
    await user.type(nameInput, "Updated novel");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: "/products/$productId",
        params: { productId: "7" },
      }),
    );
    expect(saveProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Updated novel", categoryId: 1 }),
    );
  });
});
