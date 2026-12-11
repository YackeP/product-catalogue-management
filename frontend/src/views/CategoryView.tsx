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
  Button,
  Card,
  ErrorBox,
  Field,
  FormGrid,
  Header,
  Notice,
  Page,
  Subtitle,
  Title,
} from "./Common.styles";
import { apiErrorMessage } from "../utils/apiErrorMessage";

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
  grid-template-columns: repeat(5, minmax(100px, 1fr));
  padding: 12px 0;

  @media (max-width: 760px) {
    grid-template-columns: repeat(2, minmax(100px, 1fr));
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

function flattenCategories(nodes: CategoryDto[] | undefined): CategoryDto[] {
  const result: CategoryDto[] = [];
  const visit = (items: CategoryDto[]) => {
    for (const item of items) {
      result.push(item);
      visit(item.children);
    }
  };
  visit(nodes ?? []);
  return result;
}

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

function findCategoryPath(
  nodes: CategoryDto[] | undefined,
  id: string,
  parents: string[] = [],
): string[] | undefined {
  for (const item of nodes ?? []) {
    const path = [...parents, item.name];
    if (String(item.id) === id) return path;
    const childPath = findCategoryPath(item.children, id, path);
    if (childPath) return childPath;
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
  const [inheritedAttributes, setInheritedAttributes] = useState<AttributeDefinitionDto[]>([]);
  const [error, setError] = useState("");
  const flatCategories = useMemo(
    () => flattenCategories(tree.data),
    [tree.data],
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
        dictionaryId: attribute.type === "DICTIONARY" ? attribute.dictionaryId ?? null : null,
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
            <Title>Categories</Title>
            <Subtitle>Browse and manage the category tree.</Subtitle>
          </div>
          <Button onClick={() => void navigate({ to: "/categories/new" })}>
            Add category
          </Button>
        </Header>
        <Card>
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
        </Card>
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
        <Header>
          <div>
            <Title>{isNew ? "Create category" : "Edit category"}</Title>
            <Subtitle>Set its location and attribute definitions.</Subtitle>
          </div>
        </Header>
        <Card>
          {error && <ErrorBox role="alert">{error}</ErrorBox>}
          <form onSubmit={(event) => void save(event)}>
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
                  {flatCategories
                    .filter((item) => !invalidParentIds.has(String(item.id)))
                    .map((item) => (
                      <option key={String(item.id)} value={String(item.id)}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </Field>
            </FormGrid>

            <h2 style={{ fontSize: 18, marginTop: 24 }}>Owned attributes</h2>
            <Notice>
              The API retains omitted definitions, so existing attributes cannot be
              removed here. Dictionary definitions require an existing dictionary ID.
            </Notice>
            {attributes.map((attribute, index) => {
              const update = (changes: Partial<AttributeRow>) =>
                setAttributes((current) =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, ...changes } : item,
                  ),
                );
              return (
                <AttributeGrid key={attribute.id ? String(attribute.id) : `new-${index}`}>
                  <Field>
                    Name
                    <input
                      value={attribute.name}
                      onChange={(event) => update({ name: event.target.value })}
                    />
                  </Field>
                  <Field>
                    Code
                    <input
                      value={attribute.code}
                      disabled={Boolean(attribute.id)}
                      onChange={(event) => update({ code: event.target.value })}
                    />
                  </Field>
                  <Field>
                    Type
                    <select
                      value={attribute.type}
                      onChange={(event) =>
                        update({ type: event.target.value as AttributeTypeKey })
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
                          requirement: event.target.value as AttributeRequirementKey,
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
                        update({ multiValued: event.target.value === "true" })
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
                          current.filter((_, itemIndex) => itemIndex !== index),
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
            <Actions style={{ marginTop: 20 }}>
              <Button
                type="submit"
                disabled={addCategory.isPending || editCategory.isPending}
              >
                Save category
              </Button>
              <Button
                type="button"
                data-variant="secondary"
                onClick={() => void navigate({ to: "/categories" })}
              >
                Cancel
              </Button>
            </Actions>
          </form>
        </Card>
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

  const allAttributes = [...inheritedAttributes, ...category.data.attributeDefinitions];
  const hasDraftRequired = allAttributes.some(
    (attribute) => attribute.requirement === "REQUIRED_DRAFT",
  );
  const path = findCategoryPath(tree.data, categoryId);

  return (
    <Page>
      <Header>
        <div>
          <Title>{category.data.name}</Title>
          <Subtitle>Category details and inherited attribute rules.</Subtitle>
        </div>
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
      </Header>
      <Card>
        {error && <ErrorBox role="alert">{error}</ErrorBox>}
        <p>Path: {path?.join(" > ") ?? category.data.name}</p>
        {category.data.parentId && (
          <p>
            Parent:{" "}
            <Link
              to="/categories/$categoryId"
              params={{ categoryId: String(category.data.parentId) }}
            >
              {flatCategories.find(
                (item) => item.id === category.data?.parentId,
              )?.name ?? "View parent"}
            </Link>
          </p>
        )}
        <h2 style={{ marginTop: 0 }}>Applicable attributes</h2>
        {allAttributes.length > 0 ? (
          allAttributes.map((attribute) => (
            <p key={String(attribute.id)}>
              <strong>{attribute.name}</strong> ({attribute.code}) — {attribute.type},{" "}
              {attribute.requirement}, {attribute.multiValued ? "multi-valued" : "single-value"}
              {inheritedAttributes.some((inherited) => inherited.id === attribute.id)
                ? " · inherited"
                : ""}
            </p>
          ))
        ) : (
          <p>No attributes defined.</p>
        )}
        {hasDraftRequired && (
          <Notice>
            This category tree has attributes in REQUIRED_DRAFT migration. Review
            active products before promoting a definition; the backend prevents
            promotion while an active product is missing its value.
          </Notice>
        )}
        <h2>Subcategories</h2>
        {category.data.children.length > 0 ? (
          <Tree>
            {category.data.children.map((child) => (
              <li key={String(child.id)}>
                <Link
                  to="/categories/$categoryId"
                  params={{ categoryId: String(child.id) }}
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </Tree>
        ) : (
          <p>No subcategories.</p>
        )}
        <Actions style={{ marginTop: 20 }}>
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
      </Card>
    </Page>
  );
}

export default CategoryView;
