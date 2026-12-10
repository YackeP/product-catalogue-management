import {
  AppShell,
  Brand,
  BrandMark,
  EnvironmentLabel,
  TopBar,
} from "./App.styles";
import GlobalStyles from "./GlobalStyles";
import ProductList from "./views/ProductList";

function App() {
  return (
    <>
      <GlobalStyles />
      <AppShell>
        <TopBar>
          <Brand href="/" aria-label="Product Catalogue home">
            <BrandMark aria-hidden="true">P</BrandMark>
            Product Catalogue
          </Brand>
          <EnvironmentLabel>Product API</EnvironmentLabel>
        </TopBar>
        <ProductList />
      </AppShell>
    </>
  );
}

export default App;
