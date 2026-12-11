import { HeadingLevel } from "@ariakit/react";
import { useGetAllProducts } from "../gen/hooks";
import {
  CategoryPath,
  DemoNote,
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

function ProductList() {
  const { data: products, error, isError, isPending } = useGetAllProducts();
  const productCount = isPending
    ? "Loading"
    : isError
      ? "Unavailable"
      : products
        ? `${products.length} products`
        : "Unavailable";

  return (
    <MainContent>
      <PageHeading>
        <PageIntro>
          <Eyebrow>CATALOGUE</Eyebrow>
          <HeadingLevel level={1}>
            <PageTitle>Products</PageTitle>
          </HeadingLevel>
          <PageDescription>
            View product details from your catalogue service.
          </PageDescription>
        </PageIntro>
        <ProductCount>{productCount}</ProductCount>
      </PageHeading>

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
        ) : products.length === 0 ? (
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
                  {products.map((product, index) => {
                    const categoryPath =
                      product.categories
                        ?.map((category) => category.name)
                        .filter((name): name is string => Boolean(name))
                        .join(" > ") || "—";

                    return (
                      <TableRow
                        key={
                          product.id?.toString() ??
                          product.ean ??
                          `${product.name ?? "product"}-${index}`
                        }
                        role="row"
                      >
                        <ProductName role="cell">
                          {product.name ?? "—"}
                        </ProductName>
                        <ProductEan role="cell">
                          {product.ean ?? "—"}
                        </ProductEan>
                        <CategoryPath
                          role="cell"
                          aria-label={
                            categoryPath === "—"
                              ? "No category assigned"
                              : `Category path: ${categoryPath}`
                          }
                        >
                          {categoryPath}
                        </CategoryPath>
                        <TableCell role="cell">
                          <StatusBadge $status={product.status}>
                            <StatusIndicator aria-hidden="true" />
                            {product.status === "ACTIVE"
                              ? "Active"
                              : product.status === "DRAFT"
                                ? "Draft"
                                : "—"}
                          </StatusBadge>
                        </TableCell>
                        <UnavailableValue
                          role="cell"
                          aria-label="Completeness not provided by the API"
                        >
                          —
                        </UnavailableValue>
                        <ModifiedDate role="cell">
                          {product.lastModifiedAt
                            ? dateFormatter.format(
                                new Date(product.lastModifiedAt),
                              )
                            : "—"}
                          {product.lastModifiedAt && (
                            <ModifiedTime>
                              {timeFormatter.format(
                                new Date(product.lastModifiedAt),
                              )}
                            </ModifiedTime>
                          )}
                        </ModifiedDate>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </ProductTable>
            </TableScroll>
            <TableFooter>
              <FooterText>Showing all {products.length} products</FooterText>
              <DemoNote>
                Product completeness is not included in the API response.
              </DemoNote>
            </TableFooter>
          </>
        )}
      </TableCard>
    </MainContent>
  );
}

export default ProductList;
