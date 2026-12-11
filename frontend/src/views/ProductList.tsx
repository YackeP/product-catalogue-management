import { HeadingLevel } from "@ariakit/react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import { useGetAllProducts, useGetCategoryTree } from "../gen/hooks";
import type { CategoryDto } from "../gen/types";
import { CategoryPathLinks } from "../components/CategoryPathLinks";
import {
  Actions,
  Button,
  Field,
  LinkButton,
} from "./Common.styles";
import {
  CategoryPath,
  Eyebrow,
  FooterText,
  MainContent,
  ModifiedDate,
  ModifiedTime,
  PageDescription,
  PageHeading,
  PageIntro,
  PageTitle,
  ProductCount,
  ProductEan,
  ProductName,
  ProductTable,
  RequestMessage,
  StatusBadge,
  StatusIndicator,
  TableBody,
  TableCard,
  TableCell,
  TableFooter,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableScroll,
  UnavailableValue,
} from "./ProductList.styles";

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
});

type Props = {
  missingRequired?: boolean;
};

function ProductList({ missingRequired = false }: Props) {
  const navigate = useNavigate({ from: "/products" });
  const search = useSearch({ from: "/products" });
  const { data: products, error, isError, isPending } = useGetAllProducts();
  const { data: categoryTree } = useGetCategoryTree();
  const pageSize = 20;

  const categories = useMemo(() => {
    const result: Array<{ id: number; path: string }> = [];
    const visit = (nodes: CategoryDto[], parents: string[]) => {
      for (const node of nodes) {
        const path = [...parents, node.name];
        result.push({ id: node.id, path: path.join(" > ") });
        visit(node.children, path);
      }
    };
    visit(categoryTree ?? [], []);
    return result;
  }, [categoryTree]);

  const selectedCategoryIds = useMemo(() => {
    if (!search.category) return new Set<string>();
    const result = new Set<string>();
    const visit = (nodes: CategoryDto[], include: boolean) => {
      for (const node of nodes) {
        const selected = include || String(node.id) === search.category;
        if (selected) result.add(String(node.id));
        visit(node.children, selected);
      }
    };
    visit(categoryTree ?? [], false);
    return result;
  }, [categoryTree, search.category]);

  const visibleProducts = useMemo(() => {
    let result = products ? [...products] : [];
    const query = search.search?.trim().toLocaleLowerCase() ?? "";
    if (query) {
      result = result.filter((product) =>
        product.name.toLocaleLowerCase().includes(query) ||
        product.ean.toLocaleLowerCase().includes(query),
      );
    }
    if (search.status) {
      result = result.filter((product) => product.status === search.status);
    }
    if (search.category) {
      result = result.filter((product) =>
        product.categories.some((category) => selectedCategoryIds.has(String(category.id))),
      );
    }
    if (missingRequired) {
      result = result.filter(
        (product) =>
          (product.requiredAttributesFilled ?? 0) <
          (product.requiredAttributesTotal ?? 0),
      );
    }
    result.sort((left, right) => {
      if (search.sort === "modified") {
        return (
          new Date(right.lastModifiedAt).getTime() -
          new Date(left.lastModifiedAt).getTime()
        );
      }
      return left.name.localeCompare(right.name);
    });
    return result;
  }, [products, search, missingRequired, selectedCategoryIds]);

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
  const page = Math.min(search.page ?? 1, pageCount);
  const pagedProducts = visibleProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );
  const productCount = isPending
    ? "Loading"
    : isError
      ? "Unavailable"
      : products
        ? `${products.length} products`
        : "Unavailable";

  const updateSearch = (changes: Partial<typeof search>) => {
    void navigate({
      search: (previous) => ({
        ...previous,
        ...changes,
      }),
    });
  };

  return (
    <MainContent>
      <PageHeading>
        <PageIntro>
          <Eyebrow>CATALOGUE</Eyebrow>
          <HeadingLevel level={1}>
            <PageTitle>
              {missingRequired ? "Products to complete" : "Products"}
            </PageTitle>
          </HeadingLevel>
          <PageDescription>
            {missingRequired
              ? "Products with one or more missing required attributes."
              : "Search and filter products in your catalogue."}
          </PageDescription>
        </PageIntro>
        <Actions>
          <LinkButton as={Link} to="/products/missing-required">
            Missing required attributes
          </LinkButton>
          <Button onClick={() => void navigate({ to: "/products/new" })}>
            Add product
          </Button>
          <ProductCount>{productCount}</ProductCount>
        </Actions>
      </PageHeading>

      <TableCard
        aria-label="Product filters"
        style={{ marginBottom: 16, padding: 16 }}
      >
        <Actions>
          <Field>
            Search
            <input
              value={search.search ?? ""}
              onChange={(event) =>
                updateSearch({ search: event.target.value || undefined, page: 1 })
              }
              placeholder="Name or EAN"
            />
          </Field>
          <Field>
            Category
            <select
              value={search.category ?? ""}
              onChange={(event) =>
                updateSearch({ category: event.target.value || undefined, page: 1 })
              }
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={String(category.id)} value={String(category.id)}>
                  {category.path}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            Status
            <select
              value={search.status ?? ""}
              onChange={(event) =>
                updateSearch({
                  status:
                    event.target.value === "DRAFT" || event.target.value === "ACTIVE"
                      ? event.target.value
                      : undefined,
                  page: 1,
                })
              }
            >
              <option value="">All statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
            </select>
          </Field>
          <Field>
            Sort
            <select
              value={search.sort ?? "name"}
              onChange={(event) =>
                updateSearch({
                  sort: event.target.value === "modified" ? "modified" : "name",
                })
              }
            >
              <option value="name">Name</option>
              <option value="modified">Last modified</option>
            </select>
          </Field>
        </Actions>
      </TableCard>

      <TableCard aria-label="Product list">
        {isPending ? (
          <RequestMessage role="status">Loading products…</RequestMessage>
        ) : isError ? (
          <RequestMessage role="alert">
            Unable to load products: {error.message}
          </RequestMessage>
        ) : !products ? (
          <RequestMessage role="alert">
            The product service returned no response data.
          </RequestMessage>
        ) : visibleProducts.length === 0 ? (
          <RequestMessage role="status">No products found.</RequestMessage>
        ) : (
          <>
            <TableScroll>
              <ProductTable aria-label="Products" role="table">
                <TableHead role="rowgroup">
                  <TableRow role="row">
                    <TableHeaderCell role="columnheader" scope="col">
                      Product
                    </TableHeaderCell>
                    <TableHeaderCell role="columnheader" scope="col">
                      EAN
                    </TableHeaderCell>
                    <TableHeaderCell role="columnheader" scope="col">
                      Category
                    </TableHeaderCell>
                    <TableHeaderCell role="columnheader" scope="col">
                      Status
                    </TableHeaderCell>
                    <TableHeaderCell role="columnheader" scope="col">
                      Completeness
                    </TableHeaderCell>
                    <TableHeaderCell role="columnheader" scope="col">
                      Last modified
                    </TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody role="rowgroup">
                  {pagedProducts.map((product) => {
                    return (
                      <TableRow key={String(product.id)} role="row">
                        <ProductName role="cell">
                          <Link
                            to="/products/$productId"
                            params={{ productId: String(product.id) }}
                          >
                            {product.name}
                          </Link>
                        </ProductName>
                        <ProductEan role="cell">{product.ean}</ProductEan>
                        <CategoryPath role="cell">
                          {product.categories.length > 0
                            ? (
                                <CategoryPathLinks
                                  categories={product.categories}
                                  separator=">"
                                />
                              )
                            : "—"}
                        </CategoryPath>
                        <TableCell role="cell">
                          <StatusBadge $status={product.status}>
                            <StatusIndicator aria-hidden="true" />
                            {product.status === "ACTIVE" ? "Active" : "Draft"}
                          </StatusBadge>
                        </TableCell>
                        <UnavailableValue role="cell">
                          {product.requiredAttributesFilled ?? 0}/
                          {product.requiredAttributesTotal ?? 0}
                        </UnavailableValue>
                        <ModifiedDate role="cell">
                          {dateFormatter.format(new Date(product.lastModifiedAt))}
                          <ModifiedTime>
                            {timeFormatter.format(new Date(product.lastModifiedAt))}
                          </ModifiedTime>
                        </ModifiedDate>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </ProductTable>
            </TableScroll>
            <TableFooter>
              <FooterText>
                Showing {pagedProducts.length} of {visibleProducts.length} products
              </FooterText>
              <Actions>
                <Button
                  data-variant="secondary"
                  disabled={page <= 1}
                  onClick={() => updateSearch({ page: page - 1 })}
                >
                  Previous
                </Button>
                <FooterText>
                  Page {page} of {pageCount}
                </FooterText>
                <Button
                  data-variant="secondary"
                  disabled={page >= pageCount}
                  onClick={() => updateSearch({ page: page + 1 })}
                >
                  Next
                </Button>
              </Actions>
            </TableFooter>
          </>
        )}
      </TableCard>
    </MainContent>
  );
}

export default ProductList;
