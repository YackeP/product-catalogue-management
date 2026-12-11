import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
});
