import { HeadingLevel } from "@ariakit/react";
import type { ProductRow } from "../types/product";
import {
  CategoryPath,
  CompletionLabel,
  CompletionValue,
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
} from "./ProductList.styles";

const products: ProductRow[] = [
  {
    id: 1,
    ean: "9780141036144",
    name: "The Book of Lost Things",
    categoryPath: "Books / Fiction / Fantasy",
    status: "ACTIVE",
    requiredAttributes: { completed: 9, total: 9 },
    lastModifiedAt: "2026-12-10T14:32:00Z",
  },
  {
    id: 2,
    ean: "9780307474278",
    name: "The Girl with the Dragon Tattoo",
    categoryPath: "Books / Fiction / Crime",
    status: "ACTIVE",
    requiredAttributes: { completed: 8, total: 8 },
    lastModifiedAt: "2026-12-10T11:08:00Z",
  },
  {
    id: 3,
    ean: "9780553386790",
    name: "A Brief History of Time",
    categoryPath: "Books / Science / Popular science",
    status: "DRAFT",
    requiredAttributes: { completed: 6, total: 9 },
    lastModifiedAt: "2026-12-09T16:45:00Z",
  },
  {
    id: 4,
    ean: "9780062315007",
    name: "The Alchemist",
    categoryPath: "Books / Fiction / Contemporary",
    status: "ACTIVE",
    requiredAttributes: { completed: 9, total: 9 },
    lastModifiedAt: "2026-12-09T09:21:00Z",
  },
  {
    id: 5,
    ean: "9781501173219",
    name: "Educated",
    categoryPath: "Books / Biography / Memoir",
    status: "DRAFT",
    requiredAttributes: { completed: 7, total: 9 },
    lastModifiedAt: "2026-12-08T13:14:00Z",
  },
  {
    id: 6,
    ean: "9780590353427",
    name: "Harry Potter and the Sorcerer's Stone",
    categoryPath: "Books / Fiction / Fantasy",
    status: "ACTIVE",
    requiredAttributes: { completed: 9, total: 9 },
    lastModifiedAt: "2026-12-07T17:56:00Z",
  },
  {
    id: 7,
    ean: "9780735211292",
    name: "Atomic Habits",
    categoryPath: "Books / Non-fiction / Self-help",
    status: "DRAFT",
    requiredAttributes: { completed: 5, total: 8 },
    lastModifiedAt: "2026-12-06T10:03:00Z",
  },
];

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
  return (
    <MainContent>
      <PageHeading>
        <PageIntro>
          <Eyebrow>CATALOGUE</Eyebrow>
          <HeadingLevel level={1}>
            <PageTitle>Products</PageTitle>
          </HeadingLevel>
          <PageDescription>
            Review product details and attribute completeness.
          </PageDescription>
        </PageIntro>
        <ProductCount>{products.length} products</ProductCount>
      </PageHeading>

      <TableCard aria-label="Product list">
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
              {products.map((product) => {
                const isComplete =
                  product.requiredAttributes.completed ===
                  product.requiredAttributes.total;

                return (
                  <TableRow key={product.id} role="row">
                    <ProductName role="cell">{product.name}</ProductName>
                    <ProductEan role="cell">{product.ean}</ProductEan>
                    <CategoryPath role="cell">
                      {product.categoryPath}
                    </CategoryPath>
                    <TableCell role="cell">
                      <StatusBadge $status={product.status}>
                        <StatusIndicator aria-hidden="true" />
                        {product.status === "ACTIVE" ? "Active" : "Draft"}
                      </StatusBadge>
                    </TableCell>
                    <TableCell role="cell">
                      <CompletionValue $complete={isComplete}>
                        {product.requiredAttributes.completed}/
                        {product.requiredAttributes.total}
                      </CompletionValue>
                      <CompletionLabel> required</CompletionLabel>
                    </TableCell>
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
          <FooterText>Showing all {products.length} products</FooterText>
          <DemoNote>Sample data · stored locally</DemoNote>
        </TableFooter>
      </TableCard>
    </MainContent>
  );
}

export default ProductList;
