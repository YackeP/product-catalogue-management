import type { CategoryDto } from "../gen/types";
import type { Product } from "../types/product";

export type ProductListFilters = {
  search?: string;
  category?: string;
  status?: "DRAFT" | "ACTIVE";
  sort?: "name" | "modified";
  page?: number;
};

export type ProductListPage = {
  visibleProducts: Product[];
  page: number;
  pageCount: number;
  pagedProducts: Product[];
};

const pageSize = 20;

export function getProductListPage(
  products: Product[] | undefined,
  categoryTree: CategoryDto[] | undefined,
  filters: ProductListFilters,
  missingRequired = false,
): ProductListPage {
  const selectedCategoryIds = new Set<string>();
  if (filters.category) {
    const visit = (nodes: CategoryDto[], include: boolean) => {
      for (const node of nodes) {
        const selected = include || String(node.id) === filters.category;
        if (selected) selectedCategoryIds.add(String(node.id));
        visit(node.children, selected);
      }
    };
    visit(categoryTree ?? [], false);
  }

  let visibleProducts = products ? [...products] : [];
  const query = filters.search?.trim().toLocaleLowerCase() ?? "";
  if (query) {
    visibleProducts = visibleProducts.filter(
      (product) =>
        product.name.toLocaleLowerCase().includes(query) ||
        product.ean.toLocaleLowerCase().includes(query),
    );
  }
  if (filters.status) {
    visibleProducts = visibleProducts.filter(
      (product) => product.status === filters.status,
    );
  }
  if (filters.category) {
    visibleProducts = visibleProducts.filter((product) =>
      product.categories.some((category) =>
        selectedCategoryIds.has(String(category.id)),
      ),
    );
  }
  if (missingRequired) {
    visibleProducts = visibleProducts.filter(
      (product) =>
        (product.requiredAttributesFilled ?? 0) <
        (product.requiredAttributesTotal ?? 0),
    );
  }
  visibleProducts.sort((left, right) => {
    if (filters.sort === "modified") {
      return (
        new Date(right.lastModifiedAt).getTime() -
        new Date(left.lastModifiedAt).getTime()
      );
    }
    return left.name.localeCompare(right.name);
  });

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
  const page = Math.min(filters.page ?? 1, pageCount);

  return {
    visibleProducts,
    page,
    pageCount,
    pagedProducts: visibleProducts.slice(
      (page - 1) * pageSize,
      page * pageSize,
    ),
  };
}
