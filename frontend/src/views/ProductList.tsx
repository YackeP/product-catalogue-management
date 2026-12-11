import { HeadingLevel } from "@ariakit/react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import { useGetAllProducts, useGetCategoryTree } from "../gen/hooks";
import { CategoryPathLinks } from "../components/CategoryPathLinks";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import { getProductListPage } from "../utils/productListData";
import {
  Actions,
  Button,
  Field,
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
  const categories = useMemo(
    () => flattenCategoryOptions(categoryTree),
    [categoryTree],
  );
  const { visibleProducts, page, pageCount, pagedProducts } = useMemo(
    () => getProductListPage(products, categoryTree, search, missingRequired),
    [products, categoryTree, search, missingRequired],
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
          <Button
            data-variant="secondary"
            onClick={() => void navigate({ to: "/products/missing-required" })}
          >
            Missing required attributes
          </Button>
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
