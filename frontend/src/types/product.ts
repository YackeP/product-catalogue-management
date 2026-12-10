export type ProductStatus = "DRAFT" | "ACTIVE";

export type Product = {
  ean: string;
  name: string;
  status: ProductStatus;
  id: number;
  lastModifiedAt: string;
};

export type ProductRow = Product & {
  categoryPath: string;
  requiredAttributes: {
    completed: number;
    total: number;
  };
};
