import {
  Outlet,
  Navigate,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import CategoryView from "./views/CategoryView";
import ProductDetail from "./views/ProductDetail";
import ProductForm from "./views/ProductForm";
import ProductList from "./views/ProductList";
import RootLayout from "./views/RootLayout";

export type ProductListSearch = {
  search?: string;
  category?: string;
  status?: "DRAFT" | "ACTIVE";
  sort?: "name" | "modified";
  page?: number;
};

function validateProductSearch(search: Record<string, unknown>): ProductListSearch {
  return {
    search: typeof search.search === "string" ? search.search : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    status: search.status === "DRAFT" || search.status === "ACTIVE" ? search.status : undefined,
    sort: search.sort === "modified" ? "modified" : "name",
    page: typeof search.page === "number" && Number.isInteger(search.page) && search.page > 0
      ? search.page
      : 1,
  };
}

const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Navigate to="/products" />,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "products",
  validateSearch: validateProductSearch,
  component: Outlet,
});

const productsIndexRoute = createRoute({
  getParentRoute: () => productsRoute,
  path: "/",
  component: () => <ProductList />,
});

const missingRequiredRoute = createRoute({
  getParentRoute: () => productsRoute,
  path: "missing-required",
  component: () => <ProductList missingRequired />,
});

const newProductRoute = createRoute({
  getParentRoute: () => productsRoute,
  path: "new",
  component: () => <ProductForm />,
});

const productDetailRoute = createRoute({
  getParentRoute: () => productsRoute,
  path: "$productId",
  component: function ProductDetailPage() {
    const { productId } = productDetailRoute.useParams();
    return <ProductDetail productId={productId} />;
  },
});

const productEditRoute = createRoute({
  getParentRoute: () => productsRoute,
  path: "$productId/edit",
  component: function ProductEditPage() {
    const { productId } = productEditRoute.useParams();
    return <ProductForm productId={productId} />;
  },
});

const categoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "categories",
  component: Outlet,
});

const categoriesIndexRoute = createRoute({
  getParentRoute: () => categoriesRoute,
  path: "/",
  component: () => <CategoryView />,
});

const newCategoryRoute = createRoute({
  getParentRoute: () => categoriesRoute,
  path: "new",
  component: () => <CategoryView categoryId="new" />,
});

const categoryDetailRoute = createRoute({
  getParentRoute: () => categoriesRoute,
  path: "$categoryId",
  component: function CategoryDetailPage() {
    const { categoryId } = categoryDetailRoute.useParams();
    return <CategoryView categoryId={categoryId} />;
  },
});

const categoryEditRoute = createRoute({
  getParentRoute: () => categoriesRoute,
  path: "$categoryId/edit",
  component: function CategoryEditPage() {
    const { categoryId } = categoryEditRoute.useParams();
    return <CategoryView categoryId={categoryId} editing />;
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  productsRoute.addChildren([
    productsIndexRoute,
    missingRequiredRoute,
    newProductRoute,
    productDetailRoute,
    productEditRoute,
  ]),
  categoriesRoute.addChildren([
    categoriesIndexRoute,
    newCategoryRoute,
    categoryDetailRoute,
    categoryEditRoute,
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
