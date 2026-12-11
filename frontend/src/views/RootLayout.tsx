import { Link, Outlet } from "@tanstack/react-router";
import {
  AppShell,
  Brand,
  BrandMark,
  EnvironmentLabel,
  TopBar,
} from "../App.styles";
import GlobalStyles from "../GlobalStyles";

function RootLayout() {
  return (
    <>
      <GlobalStyles />
      <AppShell>
        <TopBar>
          <Brand as={Link} to="/products" aria-label="Product Catalogue home">
            <BrandMark aria-hidden="true">P</BrandMark>
            Product Catalogue
          </Brand>
          <nav aria-label="Main navigation">
            <Link to="/products">Products</Link>
            <Link to="/categories">Categories</Link>
            <EnvironmentLabel>Product API</EnvironmentLabel>
          </nav>
        </TopBar>
        <Outlet />
      </AppShell>
    </>
  );
}

export default RootLayout;
