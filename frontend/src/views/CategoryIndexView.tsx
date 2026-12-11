import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import styled from "styled-components";
import { useGetCategoryTree } from "../gen/hooks";
import type { CategoryDto } from "../gen/types";
import { categoryLinkStyles } from "../components/CategoryLink.styles";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import {
  Button,
  ErrorBox,
  Eyebrow,
  Header,
  HeaderActions,
  Page,
  SectionBody,
  SectionCard,
  SectionDescription,
  SectionHeader,
  SectionTitle,
  StatusPill,
  Subtitle,
  Title,
} from "./Common.styles";

const Tree = styled.ul`
  list-style: none;
  margin: 0;
  padding-left: 0;

  ul {
    border-left: 1px solid #e5e8ef;
    list-style: none;
    margin: 6px 0 6px 10px;
    padding-left: 18px;
  }

  li {
    margin: 8px 0;
  }

  a {
    font-size: 14px;

    ${categoryLinkStyles}
  }
`;

function CategoryTree({ nodes }: { nodes: CategoryDto[] }) {
  return (
    <Tree>
      {nodes.map((category) => (
        <li key={String(category.id)}>
          <Link
            to="/categories/$categoryId"
            params={{ categoryId: String(category.id) }}
          >
            {category.name}
          </Link>
          {category.children.length > 0 && (
            <CategoryTree nodes={category.children} />
          )}
        </li>
      ))}
    </Tree>
  );
}

function CategoryIndexView() {
  const navigate = useNavigate();
  const tree = useGetCategoryTree();
  const categoryCount = useMemo(
    () => flattenCategoryOptions(tree.data).length,
    [tree.data],
  );

  return (
    <Page>
      <Header>
        <div>
          <Eyebrow>Catalogue structure</Eyebrow>
          <Title>Categories</Title>
          <Subtitle>Browse and manage the category tree.</Subtitle>
        </div>
        <HeaderActions>
          <Button onClick={() => void navigate({ to: "/categories/new" })}>
            Add category
          </Button>
        </HeaderActions>
      </Header>
      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Category hierarchy</SectionTitle>
            <SectionDescription>
              Select a category to inspect its attributes and subcategories.
            </SectionDescription>
          </div>
          <StatusPill>{categoryCount} categories</StatusPill>
        </SectionHeader>
        <SectionBody>
          {tree.isPending ? (
            "Loading categories…"
          ) : tree.isError ? (
            <ErrorBox role="alert">
              Unable to load categories: {tree.error.message}
            </ErrorBox>
          ) : tree.data?.length ? (
            <CategoryTree nodes={tree.data} />
          ) : (
            "No categories found."
          )}
        </SectionBody>
      </SectionCard>
    </Page>
  );
}

export default CategoryIndexView;
