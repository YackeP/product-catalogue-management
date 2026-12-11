import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import styled from "styled-components";
import { getCategory } from "../gen/clients/getCategory";
import {
  getCategoryTreeQueryKey,
  useAddCategory,
  useEditCategory,
  useGetCategory,
  useGetCategoryTree,
} from "../gen/hooks";
import { useQueryClient } from "@tanstack/react-query";
import type {
  AttributeDefinitionDto,
  AttributeRequirementKey,
  AttributeTypeKey,
  CategoryDto,
} from "../gen/types";
import {
  Actions,
  AttributeMeta,
  AttributeName,
  AttributeTable,
  AttributeTableWrap,
  AttributeValue,
  Button,
  BreadcrumbSeparator,
  Breadcrumbs,
  DetailValue,
  Eyebrow,
  ErrorBox,
  Field,
  FormGrid,
  FormSection,
  FormSectionDescription,
  FormSectionHeading,
  FormSectionTitle,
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
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import { CategoryPathLinks } from "../components/CategoryPathLinks";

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
    color: #3157c8;
    font-size: 14px;
    text-decoration: none;
  }
`;

const AttributeGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  padding: 12px 0;
`;

const ChildCategoryLinks = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));

  a {
    background: #fafbfc;
    border: 1px solid #e8ebf1;
    border-radius: 10px;
    color: #3157c8;
    display: flex;
    flex-direction: column;
    font-size: 13px;
    font-weight: 650;
    gap: 5px;
    padding: 14px;
    text-decoration: none;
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

type AttributeRow = {
  id?: number | null;
  code: string;
  name: string;
  type: AttributeTypeKey;
  requirement: AttributeRequirementKey;
  multiValued: boolean;
  dictionaryId?: number | null;
};

type Props = {
  categoryId?: string;
  editing?: boolean;
};

function findCategory(
  nodes: CategoryDto[] | undefined,
  id: string,
): CategoryDto | undefined {
  for (const item of nodes ?? []) {
    if (String(item.id) === id) return item;
    const child = findCategory(item.children, id);
    if (child) return child;
  }
  return undefined;
}

function findCategoryTrail(
  nodes: CategoryDto[] | undefined,
  id: string,
  parents: CategoryDto[] = [],
): CategoryDto[] | undefined {
  for (const item of nodes ?? []) {
    const trail = [...parents, item];
    if (String(item.id) === id) return trail;
    const childTrail = findCategoryTrail(item.children, id, trail);
    if (childTrail) return childTrail;
  }
  return undefined;
}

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

function asRow(definition: AttributeDefinitionDto): AttributeRow {
  return {
    id: definition.id,
    code: definition.code,
    name: definition.name,
    type: definition.type,
    requirement: definition.requirement,
    multiValued: definition.multiValued,
    dictionaryId: definition.dictionaryId,
  };
}

function CategoryView({ categoryId, editing = false }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isNew = categoryId === "new";
  const numericId = categoryId && !isNew ? Number(categoryId) : undefined;
  const category = useGetCategory(
    { path: { categoryId: numericId ?? 0 } },
    { query: { enabled: Boolean(numericId) } },
  );
  const tree = useGetCategoryTree();
  const addCategory = useAddCategory();
  const editCategory = useEditCategory();

  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [attributes, setAttributes] = useState<AttributeRow[]>([]);
  const [inheritedAttributes, setInheritedAttributes] = useState<
    AttributeDefinitionDto[]
  >([]);
  const [error, setError] = useState("");
  const categoryOptions = useMemo(
    () => flattenCategoryOptions(tree.data),
    [tree.data],
  );
  const categoryTrail = useMemo(
    () =>
      categoryId && !isNew
        ? findCategoryTrail(tree.data, categoryId)
        : undefined,
    [categoryId, isNew, tree.data],
  );
  const invalidParentIds = useMemo(() => {
    const invalid = new Set<string>();
    if (!categoryId || isNew) return invalid;
    const current = findCategory(tree.data, categoryId);
    const addDescendants = (item: CategoryDto) => {
      invalid.add(String(item.id));
      item.children.forEach(addDescendants);
    };
    if (current) addDescendants(current);
    return invalid;
  }, [categoryId, isNew, tree.data]);

  useEffect(() => {
    if (isNew || !category.data) return;
    setName(category.data.name);
    setParentId(category.data.parentId ? String(category.data.parentId) : "");
    setAttributes(category.data.attributeDefinitions.map(asRow));
  }, [category.data, isNew]);

  useEffect(() => {
    if (!category.data || editing || isNew) return;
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
      if (!cancelled) setInheritedAttributes(definitions);
    };
    loadAncestors().catch((caught: unknown) => {
      if (!cancelled) {
        setError(
          caught instanceof Error
            ? `Unable to load inherited attributes: ${caught.message}`
            : "Unable to load inherited attributes.",
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [category.data, editing, isNew]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    if (attributes.some((attribute) => !attribute.name.trim())) {
      setError("Each attribute needs a name.");
      return;
    }
    setError("");

    const body = {
      name: name.trim(),
      parentId: parentId ? Number(parentId) : null,
      attributeDefinitions: attributes.map((attribute) => ({
        id: attribute.id ?? null,
        code: attribute.code.trim() || null,
        name: attribute.name.trim(),
        type: attribute.type,
        requirement: attribute.requirement,
        multiValued: attribute.multiValued,
        dictionaryId:
          attribute.type === "DICTIONARY"
            ? (attribute.dictionaryId ?? null)
            : null,
      })),
    };

    try {
      if (isNew) {
        await addCategory.mutateAsync({ body });
      } else if (numericId) {
        await editCategory.mutateAsync({
          path: { categoryId: numericId },
          body,
        });
      }
      await queryClient.invalidateQueries({
        queryKey: getCategoryTreeQueryKey(),
      });
      await navigate({ to: "/categories" });
    } catch (caught) {
      setError(apiErrorMessage(caught, "Unable to save category."));
    }
  };

  if (!categoryId) {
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
            <StatusPill>{categoryOptions.length} categories</StatusPill>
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

  if (isNew || editing) {
    if (numericId && category.isPending) {
      return <Page>Loading category…</Page>;
    }
    if (numericId && category.isError) {
      return (
        <Page>
          <ErrorBox role="alert">
            Unable to load category: {category.error.message}
          </ErrorBox>
        </Page>
      );
    }

    return (
      <Page>
        <Breadcrumbs aria-label="Breadcrumb">
          <Link to="/categories">Categories</Link>
          {!isNew &&
            categoryTrail && (
              <>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <CategoryPathLinks categories={categoryTrail} />
              </>
            )}
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <span>{isNew ? "New category" : "Edit category"}</span>
        </Breadcrumbs>
        <Header>
          <div>
            <Eyebrow>{isNew ? "New record" : "Category settings"}</Eyebrow>
            <Title>{isNew ? "Create category" : "Edit category"}</Title>
            <Subtitle>Set its location and attribute definitions.</Subtitle>
          </div>
          <HeaderActions>
            <Button
              type="button"
              data-variant="secondary"
              onClick={() => void navigate({ to: "/categories" })}
            >
              Cancel
            </Button>
          </HeaderActions>
        </Header>
        <SectionCard>
          <SectionHeader>
            <div>
              <SectionTitle>Category configuration</SectionTitle>
              <SectionDescription>
                Choose where this category belongs and which product attributes
                apply.
              </SectionDescription>
            </div>
          </SectionHeader>
          <SectionBody>
            {error && <ErrorBox role="alert">{error}</ErrorBox>}
            <form onSubmit={(event) => void save(event)}>
              <FormSection>
                <FormSectionHeading>
                  <FormSectionTitle>Identity and location</FormSectionTitle>
                  <FormSectionDescription>
                    Categories inherit attribute requirements from their
                    ancestors.
                  </FormSectionDescription>
                </FormSectionHeading>
                <FormGrid>
                  <Field>
                    Name
                    <input
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </Field>
                  <Field>
                    Parent category
                    <select
                      value={parentId}
                      onChange={(event) => setParentId(event.target.value)}
                    >
                      <option value="">Root category</option>
                      {categoryOptions
                        .filter(
                          (item) => !invalidParentIds.has(String(item.id)),
                        )
                        .map((item) => (
                          <option key={String(item.id)} value={String(item.id)}>
                            {item.path}
                          </option>
                        ))}
                    </select>
                  </Field>
                </FormGrid>
              </FormSection>

              <FormSection>
                <FormSectionHeading>
                  <FormSectionTitle>Owned attributes</FormSectionTitle>
                  <FormSectionDescription>
                    These definitions also apply to products in this category’s
                    descendants.
                  </FormSectionDescription>
                </FormSectionHeading>
                <Notice>
                  The API retains omitted definitions, so existing attributes
                  cannot be removed here. Dictionary definitions require an
                  existing dictionary ID.
                </Notice>
                {attributes.map((attribute, index) => {
                  const update = (changes: Partial<AttributeRow>) =>
                    setAttributes((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, ...changes } : item,
                      ),
                    );
                  return (
                    <AttributeGrid
                      key={attribute.id ? String(attribute.id) : `new-${index}`}
                    >
                      <Field>
                        Name
                        <input
                          value={attribute.name}
                          onChange={(event) =>
                            update({ name: event.target.value })
                          }
                        />
                      </Field>
                      {attribute.requirement === "REQUIRED_DRAFT" && (
                        <StatusPill $tone="amber">Migration</StatusPill>
                      )}
                      <Field>
                        Code
                        <input
                          value={attribute.code}
                          disabled={Boolean(attribute.id)}
                          onChange={(event) =>
                            update({ code: event.target.value })
                          }
                        />
                      </Field>
                      <Field>
                        Type
                        <select
                          value={attribute.type}
                          onChange={(event) =>
                            update({
                              type: event.target.value as AttributeTypeKey,
                            })
                          }
                        >
                          <option value="TEXT">Text</option>
                          <option value="NUMBER">Number</option>
                          <option value="BOOLEAN">Yes/no</option>
                          <option value="DICTIONARY">Dictionary</option>
                        </select>
                      </Field>
                      <Field>
                        Requirement
                        <select
                          value={attribute.requirement}
                          onChange={(event) =>
                            update({
                              requirement: event.target
                                .value as AttributeRequirementKey,
                            })
                          }
                        >
                          <option value="OPTIONAL">Optional</option>
                          <option value="REQUIRED_DRAFT">Required draft</option>
                          <option value="REQUIRED">Required</option>
                        </select>
                      </Field>
                      <Field>
                        Multi-valued
                        <select
                          value={attribute.multiValued ? "true" : "false"}
                          onChange={(event) =>
                            update({
                              multiValued: event.target.value === "true",
                            })
                          }
                        >
                          <option value="false">No</option>
                          <option value="true">Yes</option>
                        </select>
                      </Field>
                      {attribute.type === "DICTIONARY" && (
                        <Field>
                          Dictionary ID
                          <input
                            type="number"
                            min="1"
                            value={attribute.dictionaryId?.toString() ?? ""}
                            onChange={(event) =>
                              update({
                                dictionaryId: event.target.value
                                  ? Number(event.target.value)
                                  : null,
                              })
                            }
                          />
                        </Field>
                      )}
                      {!attribute.id && (
                        <Button
                          type="button"
                          data-variant="danger"
                          onClick={() =>
                            setAttributes((current) =>
                              current.filter(
                                (_, itemIndex) => itemIndex !== index,
                              ),
                            )
                          }
                        >
                          Remove
                        </Button>
                      )}
                    </AttributeGrid>
                  );
                })}
                <Actions>
                  <Button
                    type="button"
                    data-variant="secondary"
                    onClick={() =>
                      setAttributes((current) => [
                        ...current,
                        {
                          code: "",
                          name: "",
                          type: "TEXT",
                          requirement: "OPTIONAL",
                          multiValued: false,
                        },
                      ])
                    }
                  >
                    Add attribute
                  </Button>
                </Actions>
              </FormSection>
              <Actions style={{ marginTop: 20 }}>
                <Button
                  type="submit"
                  disabled={addCategory.isPending || editCategory.isPending}
                >
                  Save category
                </Button>
              </Actions>
            </form>
          </SectionBody>
        </SectionCard>
      </Page>
    );
  }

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
            {category.data.parentId
              ? (
                  <>
                    Parent:{" "}
                    {path ? (
                      <CategoryPathLinks categories={path.slice(0, -1)} />
                    ) : (
                      categoryOptions.find(
                        (item) => item.id === category.data?.parentId,
                      )?.path ?? "—"
                    )}
                  </>
                )
              : "Top-level category"}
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

      {error && <ErrorBox role="alert">{error}</ErrorBox>}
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

      <Actions>
        <Link
          to="/products"
          search={{
            category: String(category.data.id),
            search: undefined,
            status: undefined,
            page: 1,
            sort: "name",
          }}
        >
          View products in this category tree
        </Link>
        {hasDraftRequired && (
          <Link
            to="/products/missing-required"
            search={{ category: String(category.data.id), status: "ACTIVE" }}
          >
            Review incomplete active products
          </Link>
        )}
      </Actions>
    </Page>
  );
}

export default CategoryView;
