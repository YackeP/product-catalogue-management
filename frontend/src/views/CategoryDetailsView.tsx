import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { getCategory } from "../gen/clients/getCategory";
import { useGetCategory, useGetCategoryTree } from "../gen/hooks";
import type { AttributeDefinitionDto } from "../gen/types";
import { CategoryPathLinks } from "../components/CategoryPathLinks";
import { categoryLinkStyles } from "../components/CategoryLink.styles";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import { findCategoryTrail } from "../utils/categoryTree";
import {
  AttributeMeta,
  AttributeName,
  AttributeTable,
  AttributeTableWrap,
  AttributeValue,
  BreadcrumbSeparator,
  Breadcrumbs,
  Button,
  DetailValue,
  ErrorBox,
  Eyebrow,
  Header,
  HeaderActions,
  Notice,
  Page,
  SectionBody,
  SectionCard,
  SectionDescription,
  SectionHeader,
  SectionTitle,
  StatusPill,
  Subtitle,
  SummaryCard,
  SummaryGrid,
  SummaryHint,
  SummaryLabel,
  SummaryValue,
  Title,
} from "./Common.styles";

const ChildCategoryLinks = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));

  a {
    background: #fafbfc;
    border: 1px solid #e8ebf1;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    font-size: 13px;
    font-weight: 650;
    gap: 5px;
    padding: 14px;

    ${categoryLinkStyles}
  }

  a:hover {
    background: #f5f7ff;
    border-color: #d7dff7;
  }

  span {
    color: #89909d;
    font-size: 11px;
    font-weight: 450;
  }
`;

type Props = {
  categoryId: string;
};

function CategoryDetailsView({ categoryId }: Props) {
  const navigate = useNavigate();
  const category = useGetCategory(
    { path: { categoryId: Number(categoryId) } },
    { query: { enabled: Boolean(Number(categoryId)) } },
  );
  const tree = useGetCategoryTree();
  const categoryOptions = useMemo(
    () => flattenCategoryOptions(tree.data),
    [tree.data],
  );
  const categoryTrail = useMemo(
    () => findCategoryTrail(tree.data, categoryId),
    [categoryId, tree.data],
  );
  const [inheritedAttributes, setInheritedAttributes] = useState<
    AttributeDefinitionDto[]
  >([]);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    if (!category.data) return;
    let cancelled = false;
    const loadAncestors = async () => {
      const definitions: AttributeDefinitionDto[] = [];
      let ancestorId = category.data?.parentId ?? null;
      while (ancestorId !== null) {
        const ancestor = await getCategory({
          path: { categoryId: ancestorId },
        }).unwrap();
        definitions.unshift(...ancestor.attributeDefinitions);
        ancestorId = ancestor.parentId ?? null;
      }
      if (!cancelled) {
        setInheritedAttributes(definitions);
        setPageError("");
      }
    };
    loadAncestors().catch((caught: unknown) => {
      if (!cancelled) {
        setPageError(
          caught instanceof Error
            ? `Unable to load inherited attributes: ${caught.message}`
            : "Unable to load inherited attributes.",
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [category.data]);

  if (category.isPending) return <Page>Loading category…</Page>;
  if (category.isError) {
    return (
      <Page>
        <ErrorBox role="alert">
          Unable to load category: {category.error.message}
        </ErrorBox>
      </Page>
    );
  }
  if (!category.data) return <Page>Category not found.</Page>;

  const allAttributes = [
    ...inheritedAttributes,
    ...category.data.attributeDefinitions,
  ];
  const hasDraftRequired = allAttributes.some(
    (attribute) => attribute.requirement === "REQUIRED_DRAFT",
  );
  const path = categoryTrail;

  return (
    <Page>
      <Breadcrumbs aria-label="Breadcrumb">
        <Link to="/categories">Categories</Link>
        {path && (
          <>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <CategoryPathLinks categories={path} />
          </>
        )}
      </Breadcrumbs>
      <Header>
        <div>
          <Eyebrow>Category details</Eyebrow>
          <Title>{category.data.name}</Title>
          <Subtitle>
            Category in the catalogue hierarchy, with attributes inherited by
            its products and descendants.
          </Subtitle>
        </div>
        <HeaderActions>
          <Button
            data-variant="secondary"
            onClick={() =>
              void navigate({
                to: "/products",
                search: {
                  category: String(category.data.id),
                  search: undefined,
                  status: undefined,
                  page: 1,
                  sort: "name",
                },
              })
            }
          >
            View products in this category tree
          </Button>
          {hasDraftRequired && (
            <Button
              data-variant="secondary"
              onClick={() =>
                void navigate({
                  to: "/products/missing-required",
                  search: {
                    category: String(category.data.id),
                    status: "ACTIVE",
                  },
                })
              }
            >
              Review incomplete active products
            </Button>
          )}
          <Button
            data-variant="secondary"
            onClick={() => void navigate({ to: "/categories/new" })}
          >
            Add category
          </Button>
          <Button
            onClick={() =>
              void navigate({
                to: "/categories/$categoryId/edit",
                params: { categoryId },
              })
            }
          >
            Edit category
          </Button>
        </HeaderActions>
      </Header>
      <SummaryGrid>
        <SummaryCard>
          <SummaryLabel>Category path</SummaryLabel>
          <SummaryValue>
            <CategoryPathLinks categories={path ?? [category.data]} />
          </SummaryValue>
          <SummaryHint>
            {category.data.parentId ? (
              <>
                Parent:{" "}
                {path ? (
                  <CategoryPathLinks categories={path.slice(0, -1)} />
                ) : (
                  (categoryOptions.find(
                    (item) => item.id === category.data?.parentId,
                  )?.path ?? "—")
                )}
              </>
            ) : (
              "Top-level category"
            )}
          </SummaryHint>
        </SummaryCard>
        <SummaryCard>
          <SummaryLabel>Subcategories</SummaryLabel>
          <SummaryValue>{category.data.children.length}</SummaryValue>
          <SummaryHint>Direct descendants</SummaryHint>
        </SummaryCard>
        <SummaryCard>
          <SummaryLabel>Applicable attributes</SummaryLabel>
          <SummaryValue>{allAttributes.length}</SummaryValue>
          <SummaryHint>
            {inheritedAttributes.length} inherited ·{" "}
            {category.data.attributeDefinitions.length} defined here
          </SummaryHint>
        </SummaryCard>
      </SummaryGrid>

      {pageError && <ErrorBox role="alert">{pageError}</ErrorBox>}
      {hasDraftRequired && (
        <Notice>
          This category tree has attributes in REQUIRED_DRAFT migration. Review
          active products before promoting a definition; the backend prevents
          promotion while an active product is missing its value.
        </Notice>
      )}
      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Applicable attributes</SectionTitle>
            <SectionDescription>
              Required values are combined from this category and all ancestors.
            </SectionDescription>
          </div>
          <StatusPill>{allAttributes.length} definitions</StatusPill>
        </SectionHeader>
        <SectionBody>
          {allAttributes.length > 0 ? (
            <AttributeTableWrap>
              <AttributeTable>
                <thead>
                  <tr>
                    <th scope="col">Attribute</th>
                    <th scope="col">Value type</th>
                    <th scope="col">Definition scope</th>
                    <th scope="col">Requirement</th>
                  </tr>
                </thead>
                <tbody>
                  {allAttributes.map((attribute) => {
                    const inherited = inheritedAttributes.some(
                      (item) => item.id === attribute.id,
                    );
                    return (
                      <tr key={String(attribute.id)}>
                        <td>
                          <AttributeName>{attribute.name}</AttributeName>
                          <AttributeMeta>{attribute.code}</AttributeMeta>
                        </td>
                        <td>
                          <AttributeValue>
                            {attribute.type.toLowerCase()}
                            {attribute.multiValued ? " · multiple values" : ""}
                          </AttributeValue>
                        </td>
                        <td>
                          <AttributeValue>
                            {inherited ? "Inherited" : "Defined here"}
                          </AttributeValue>
                        </td>
                        <td>
                          <StatusPill
                            $tone={
                              attribute.requirement === "REQUIRED_DRAFT"
                                ? "amber"
                                : attribute.requirement === "REQUIRED"
                                  ? "green"
                                  : "gray"
                            }
                          >
                            {attribute.requirement.replace("_", " ")}
                          </StatusPill>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </AttributeTable>
            </AttributeTableWrap>
          ) : (
            <DetailValue>No attributes apply to this category.</DetailValue>
          )}
        </SectionBody>
      </SectionCard>

      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Subcategories</SectionTitle>
            <SectionDescription>
              Child categories inherit all applicable attributes from this
              category.
            </SectionDescription>
          </div>
          <StatusPill>{category.data.children.length} children</StatusPill>
        </SectionHeader>
        <SectionBody>
          {category.data.children.length > 0 ? (
            <ChildCategoryLinks>
              {category.data.children.map((child) => (
                <Link
                  key={String(child.id)}
                  to="/categories/$categoryId"
                  params={{ categoryId: String(child.id) }}
                >
                  {child.name}
                  <span>View category details</span>
                </Link>
              ))}
            </ChildCategoryLinks>
          ) : (
            <DetailValue>No subcategories are defined.</DetailValue>
          )}
        </SectionBody>
      </SectionCard>

    </Page>
  );
}

export default CategoryDetailsView;
