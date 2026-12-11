import { describe, expect, it } from "vitest";
import type { CategoryDto } from "../gen/types";
import type { Product } from "../types/product";
import { getProductListPage } from "./productListData";

function makeProduct(
  id: number,
  name: string,
  options: Partial<Product> = {},
): Product {
  return {
    id,
    ean: String(id).padStart(13, "0"),
    name,
    status: "ACTIVE",
    lastModifiedAt: "2026-01-01T00:00:00Z",
    categories: [],
    requiredAttributesFilled: 1,
    requiredAttributesTotal: 1,
    ...options,
  };
}

describe("getProductListPage", () => {
  it("filters by category descendants, text, status, and missing attributes", () => {
    const categoryTree: CategoryDto[] = [
      {
        id: 1,
        name: "Books",
        children: [{ id: 2, name: "Fiction", children: [] }],
      },
      { id: 3, name: "Furniture", children: [] },
    ];
    const products = [
      makeProduct(1, "Alpha novel", {
        categories: [{ id: 2, name: "Fiction" }],
        requiredAttributesFilled: 0,
      }),
      makeProduct(2, "Alpha draft", {
        status: "DRAFT",
        categories: [{ id: 2, name: "Fiction" }],
        requiredAttributesFilled: 0,
      }),
      makeProduct(3, "Alpha table", {
        categories: [{ id: 3, name: "Furniture" }],
        requiredAttributesFilled: 0,
      }),
      makeProduct(4, "Complete novel", {
        categories: [{ id: 2, name: "Fiction" }],
        requiredAttributesFilled: 1,
      }),
    ];

    const result = getProductListPage(
      products,
      categoryTree,
      { category: "1", search: " ALPHA ", status: "ACTIVE" },
      true,
    );

    expect(result.visibleProducts.map((product) => product.id)).toEqual([1]);
    expect(result.pagedProducts).toEqual(result.visibleProducts);
  });

  it("sorts, clamps an out-of-range page, and does not mutate the input", () => {
    const products = Array.from({ length: 22 }, (_, index) =>
      makeProduct(index + 1, `Product ${String(22 - index).padStart(2, "0")}`),
    );
    const originalOrder = products.map((product) => product.id);

    const result = getProductListPage(products, undefined, { page: 99 });

    expect(result.pageCount).toBe(2);
    expect(result.page).toBe(2);
    expect(result.pagedProducts).toHaveLength(2);
    expect(result.visibleProducts[0]?.name).toBe("Product 01");
    expect(products.map((product) => product.id)).toEqual(originalOrder);
  });

  it("returns an empty result for a category that is not in the tree", () => {
    const result = getProductListPage(
      [makeProduct(1, "Novel", { categories: [{ id: 1, name: "Books" }] })],
      [],
      { category: "999" },
    );

    expect(result.visibleProducts).toEqual([]);
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(1);
  });
});
