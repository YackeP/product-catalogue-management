import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useForm, useSelector } from "@tanstack/react-form";
import { z } from "zod";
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
  FieldFeedback,
  FieldMessage,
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
import {
  mapApiValidationError,
  validationMessage,
} from "../utils/formValidation";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import { categoryLinkStyles } from "../components/CategoryLink.styles";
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
    font-size: 14px;

    ${categoryLinkStyles}
  }
`;

const AttributeEditor = styled.div`
  align-items: center;
  background: #fbfcfe;
  border: 1px solid #e1e6ef;
  border-radius: 12px;
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(0, 1fr) auto;
  margin: 12px 0;
  padding: 14px;

  @media (max-width: 720px) {
    align-items: stretch;
    grid-template-columns: 1fr;
  }
`;

const AttributeGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  min-width: 0;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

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

type AttributeRow = {
  id?: number | null;
  code: string;
  name: string;
  type: AttributeTypeKey;
  requirement: AttributeRequirementKey;
  multiValued: boolean;
  dictionaryId?: number | null;
};

type CategoryFormValues = {
  name: string;
  parentId: string;
  attributeDefinitions: AttributeRow[];
};

type AttributeField =
  "code" | "name" | "type" | "requirement" | "multiValued" | "dictionaryId";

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

  const [inheritedAttributes, setInheritedAttributes] = useState<
    AttributeDefinitionDto[]
  >([]);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string[]>
  >({});
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [pageError, setPageError] = useState("");
  const categorySchema = z
    .object({
      name: z
        .string()
        .trim()
        .min(1, "Category name is required.")
        .max(200, "Category name must not exceed 200 characters."),
      parentId: z
        .string()
        .refine(
          (value) =>
            value === "" ||
            (Number.isInteger(Number(value)) && Number(value) > 0),
          "Select a valid parent category.",
        ),
      attributeDefinitions: z.array(
        z.object({
          id: z.number().nullable().optional(),
          code: z
            .string()
            .trim()
            .min(1, "Attribute code is required.")
            .max(100, "Attribute code must not exceed 100 characters."),
          name: z
            .string()
            .trim()
            .min(1, "Attribute name is required.")
            .max(200, "Attribute name must not exceed 200 characters."),
          type: z.enum(["TEXT", "NUMBER", "BOOLEAN", "DICTIONARY"]),
          requirement: z.enum(["OPTIONAL", "REQUIRED_DRAFT", "REQUIRED"]),
          multiValued: z.boolean(),
          dictionaryId: z.number().int().positive().nullable().optional(),
        }),
      ),
    })
    .superRefine((value, context) => {
      const seenCodes = new Set<string>();
      const seenDictionaries = new Set<number>();
      value.attributeDefinitions.forEach((attribute, index) => {
        const code = attribute.code.trim().toLowerCase();
        if (isNew && attribute.requirement === "REQUIRED_DRAFT") {
          context.addIssue({
            code: "custom",
            path: ["attributeDefinitions", index, "requirement"],
            message:
              "Required draft is only available when editing a category.",
          });
        }
        if (code && seenCodes.has(code)) {
          context.addIssue({
            code: "custom",
            path: ["attributeDefinitions", index, "code"],
            message: "Attribute codes must be unique within this category.",
          });
        }
        if (code) seenCodes.add(code);
        if (
          attribute.type === "DICTIONARY" &&
          attribute.dictionaryId !== null &&
          attribute.dictionaryId !== undefined
        ) {
          if (seenDictionaries.has(attribute.dictionaryId)) {
            context.addIssue({
              code: "custom",
              path: ["attributeDefinitions", index, "dictionaryId"],
              message:
                "This dictionary is already assigned to another attribute.",
            });
          }
          seenDictionaries.add(attribute.dictionaryId);
        }
        if (attribute.type === "DICTIONARY" && !attribute.dictionaryId) {
          context.addIssue({
            code: "custom",
            path: ["attributeDefinitions", index, "dictionaryId"],
            message: "A dictionary ID is required for dictionary attributes.",
          });
        }
      });
    });

  const resolveCategoryField = (field: string | null, message: string) => {
    if (field === null) {
      if (message === "Category cannot be moved beneath itself") {
        return "parentId";
      }
      const missingCategory = /^Category not found: (\d+)$/.exec(message);
      if (
        missingCategory &&
        missingCategory[1] === form.getFieldValue("parentId")
      ) {
        return "parentId";
      }
      const definitions = form.getFieldValue("attributeDefinitions");
      const missingDictionary = /^Dictionary not found: (\d+)$/.exec(message);
      if (missingDictionary) {
        const index = definitions.findIndex(
          (attribute) =>
            attribute.type === "DICTIONARY" &&
            String(attribute.dictionaryId) === missingDictionary[1],
        );
        if (index >= 0) {
          return `attributeDefinitions[${index}].dictionaryId`;
        }
      }
      if (message === "Dictionary is already assigned to another attribute") {
        const matching = definitions
          .map((attribute, index) => ({ attribute, index }))
          .filter(
            ({ attribute }) =>
              attribute.type === "DICTIONARY" && attribute.dictionaryId,
          );
        if (matching.length === 1) {
          return `attributeDefinitions[${matching[0].index}].dictionaryId`;
        }
      }
      if (
        message ===
          "Attribute code already exists in this category hierarchy" ||
        message === "Attribute code already exists in this category"
      ) {
        const newAttributes = definitions
          .map((attribute, index) => ({ attribute, index }))
          .filter(({ attribute }) => !attribute.id);
        if (newAttributes.length === 1) {
          return `attributeDefinitions[${newAttributes[0].index}].code`;
        }
      }
      return undefined;
    }
    const normalized = field.replace(/\[(\d+)\]/g, ".$1");
    if (normalized === "name" || normalized === "parentId") return normalized;
    const productAttributeMatch =
      /^products\.\d+\.attributeValues\.(\d+)$/.exec(normalized);
    if (productAttributeMatch) {
      const definitionIndex =
        category.data?.attributeDefinitions.findIndex(
          (attribute) => String(attribute.id) === productAttributeMatch[1],
        ) ?? -1;
      if (definitionIndex >= 0) {
        return `attributeDefinitions[${definitionIndex}].requirement`;
      }
    }
    const attributeMatch =
      /^attributeDefinitions\.(\d+)\.(code|name|type|requirement|multiValued|dictionaryId)$/.exec(
        normalized,
      );
    return attributeMatch
      ? `attributeDefinitions[${attributeMatch[1]}].${attributeMatch[2]}`
      : undefined;
  };

  const clearServerError = (field?: string) => {
    if (!field) {
      setServerFieldErrors({});
      setFormErrors([]);
      return;
    }
    setServerFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormErrors([]);
  };

  const defaultValues: CategoryFormValues = {
    name: "",
    parentId: "",
    attributeDefinitions: [],
  };
  const form = useForm({
    defaultValues,
    validators: {
      onChange: categorySchema,
      onBlur: categorySchema,
      onSubmit: categorySchema,
    },
    onSubmit: async ({ value }) => {
      clearServerError();
      const body = {
        name: value.name.trim(),
        parentId: value.parentId ? Number(value.parentId) : null,
        attributeDefinitions: value.attributeDefinitions.map((attribute) => ({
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
        const validation = mapApiValidationError(
          caught,
          resolveCategoryField,
          "Unable to save category.",
        );
        setServerFieldErrors(validation.fieldErrors);
        setFormErrors(validation.formErrors);
      }
    },
  });
  const attributes = useSelector(
    form.store,
    (state) => state.values.attributeDefinitions,
  );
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
    form.reset({
      name: category.data.name,
      parentId: category.data.parentId ? String(category.data.parentId) : "",
      attributeDefinitions: category.data.attributeDefinitions.map(asRow),
    });
  }, [category.data, form, isNew]);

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
  }, [category.data, editing, isNew]);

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
          {!isNew && categoryTrail && (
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
            {formErrors.length > 0 && (
              <ErrorBox role="alert">{formErrors.join(" ")}</ErrorBox>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                clearServerError();
                void form.handleSubmit();
              }}
            >
              <FormSection>
                <FormSectionHeading>
                  <FormSectionTitle>Identity and location</FormSectionTitle>
                  <FormSectionDescription>
                    Categories inherit attribute requirements from their
                    ancestors.
                  </FormSectionDescription>
                </FormSectionHeading>
                <FormGrid>
                  <form.Field name="name">
                    {(field) => {
                      const message =
                        serverFieldErrors.name?.join(" ") ??
                        (field.state.meta.isTouched
                          ? validationMessage(field.state.meta.errors)
                          : undefined);
                      return (
                        <Field>
                          Name
                          <input
                            id="category-name"
                            aria-invalid={Boolean(message)}
                            aria-describedby={
                              message ? "category-name-error" : undefined
                            }
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              clearServerError("name");
                              field.handleChange(event.target.value);
                            }}
                          />
                          <FieldFeedback>
                            {message && (
                              <FieldMessage
                                id="category-name-error"
                                role="alert"
                              >
                                {message}
                              </FieldMessage>
                            )}
                          </FieldFeedback>
                        </Field>
                      );
                    }}
                  </form.Field>
                  <form.Field name="parentId">
                    {(field) => {
                      const message =
                        serverFieldErrors.parentId?.join(" ") ??
                        (field.state.meta.isTouched
                          ? validationMessage(field.state.meta.errors)
                          : undefined);
                      return (
                        <Field>
                          Parent category
                          <select
                            id="category-parent"
                            aria-invalid={Boolean(message)}
                            aria-describedby={
                              message ? "category-parent-error" : undefined
                            }
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              clearServerError("parentId");
                              field.handleChange(event.target.value);
                            }}
                          >
                            <option value="">Root category</option>
                            {categoryOptions
                              .filter(
                                (item) =>
                                  !invalidParentIds.has(String(item.id)),
                              )
                              .map((item) => (
                                <option
                                  key={String(item.id)}
                                  value={String(item.id)}
                                >
                                  {item.path}
                                </option>
                              ))}
                          </select>
                          <FieldFeedback>
                            {message && (
                              <FieldMessage
                                id="category-parent-error"
                                role="alert"
                              >
                                {message}
                              </FieldMessage>
                            )}
                          </FieldFeedback>
                        </Field>
                      );
                    }}
                  </form.Field>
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
                  const pathFor = <TField extends AttributeField>(
                    field: TField,
                  ) =>
                    `attributeDefinitions[${index}].${field}` as `attributeDefinitions[${number}].${TField}`;
                  const namePath = pathFor("name");
                  const codePath = pathFor("code");
                  const typePath = pathFor("type");
                  const requirementPath = pathFor("requirement");
                  const multiValuedPath = pathFor("multiValued");
                  const dictionaryIdPath = pathFor("dictionaryId");
                  return (
                    <AttributeEditor
                      key={attribute.id ? String(attribute.id) : `new-${index}`}
                      role="group"
                      aria-label={`Attribute definition ${attribute.name || index + 1}`}
                    >
                      <AttributeGrid>
                        <form.Field name={namePath}>
                          {(field) => {
                            const message =
                              serverFieldErrors[namePath]?.join(" ") ??
                              (field.state.meta.isTouched
                                ? validationMessage(field.state.meta.errors)
                                : undefined);
                            return (
                              <Field>
                                Name
                                <input
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={
                                    message ? `${namePath}-error` : undefined
                                  }
                                  value={field.state.value}
                                  onBlur={field.handleBlur}
                                  onChange={(event) => {
                                    clearServerError(namePath);
                                    field.handleChange(event.target.value);
                                  }}
                                />
                                <FieldFeedback>
                                  {message && (
                                    <FieldMessage
                                      id={`${namePath}-error`}
                                      role="alert"
                                    >
                                      {message}
                                    </FieldMessage>
                                  )}
                                </FieldFeedback>
                              </Field>
                            );
                          }}
                        </form.Field>
                        <form.Field name={codePath}>
                          {(field) => {
                            const message =
                              serverFieldErrors[codePath]?.join(" ") ??
                              (field.state.meta.isTouched
                                ? validationMessage(field.state.meta.errors)
                                : undefined);
                            return (
                              <Field>
                                Code
                                <input
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={
                                    message ? `${codePath}-error` : undefined
                                  }
                                  value={field.state.value}
                                  disabled={Boolean(attribute.id)}
                                  onBlur={field.handleBlur}
                                  onChange={(event) => {
                                    clearServerError(codePath);
                                    field.handleChange(event.target.value);
                                  }}
                                />
                                <FieldFeedback>
                                  {message && (
                                    <FieldMessage
                                      id={`${codePath}-error`}
                                      role="alert"
                                    >
                                      {message}
                                    </FieldMessage>
                                  )}
                                </FieldFeedback>
                              </Field>
                            );
                          }}
                        </form.Field>
                        <form.Field name={typePath}>
                          {(field) => {
                            const message =
                              serverFieldErrors[typePath]?.join(" ") ??
                              (field.state.meta.isTouched
                                ? validationMessage(field.state.meta.errors)
                                : undefined);
                            return (
                              <Field>
                                Type
                                <select
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={
                                    message ? `${typePath}-error` : undefined
                                  }
                                  value={field.state.value}
                                  onBlur={field.handleBlur}
                                  onChange={(event) => {
                                    clearServerError(typePath);
                                    clearServerError(dictionaryIdPath);
                                    field.handleChange(
                                      event.target.value as AttributeTypeKey,
                                    );
                                  }}
                                >
                                  <option value="TEXT">Text</option>
                                  <option value="NUMBER">Number</option>
                                  <option value="BOOLEAN">Yes/no</option>
                                  <option value="DICTIONARY">Dictionary</option>
                                </select>
                                <FieldFeedback>
                                  {message && (
                                    <FieldMessage
                                      id={`${typePath}-error`}
                                      role="alert"
                                    >
                                      {message}
                                    </FieldMessage>
                                  )}
                                </FieldFeedback>
                              </Field>
                            );
                          }}
                        </form.Field>
                        <form.Field name={requirementPath}>
                          {(field) => {
                            const message =
                              serverFieldErrors[requirementPath]?.join(" ") ??
                              (field.state.meta.isTouched
                                ? validationMessage(field.state.meta.errors)
                                : undefined);
                            const hasMigrationWarning =
                              attribute.requirement === "REQUIRED_DRAFT";
                            const describedBy = [
                              message ? `${requirementPath}-error` : undefined,
                              hasMigrationWarning
                                ? `${requirementPath}-warning`
                                : undefined,
                            ]
                              .filter(Boolean)
                              .join(" ");
                            return (
                              <Field>
                                Requirement
                                <select
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={describedBy || undefined}
                                  data-warning={
                                    hasMigrationWarning ? "true" : undefined
                                  }
                                  value={field.state.value}
                                  onBlur={field.handleBlur}
                                  onChange={(event) => {
                                    clearServerError(requirementPath);
                                    field.handleChange(
                                      event.target
                                        .value as AttributeRequirementKey,
                                    );
                                  }}
                                >
                                  <option value="OPTIONAL">Optional</option>
                                  {!isNew && (
                                    <option value="REQUIRED_DRAFT">
                                      Required draft
                                    </option>
                                  )}
                                  <option value="REQUIRED">Required</option>
                                </select>
                                <FieldFeedback>
                                  {message && (
                                    <FieldMessage
                                      id={`${requirementPath}-error`}
                                      role="alert"
                                    >
                                      {message}
                                    </FieldMessage>
                                  )}
                                  {hasMigrationWarning && (
                                    <FieldMessage
                                      id={`${requirementPath}-warning`}
                                      role="note"
                                      $tone="warning"
                                    >
                                      Migration: required for new products only.
                                    </FieldMessage>
                                  )}
                                </FieldFeedback>
                              </Field>
                            );
                          }}
                        </form.Field>
                        <form.Field name={multiValuedPath}>
                          {(field) => {
                            const message =
                              serverFieldErrors[multiValuedPath]?.join(" ") ??
                              (field.state.meta.isTouched
                                ? validationMessage(field.state.meta.errors)
                                : undefined);
                            return (
                              <Field>
                                Multi-valued
                                <select
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={
                                    message
                                      ? `${multiValuedPath}-error`
                                      : undefined
                                  }
                                  value={field.state.value ? "true" : "false"}
                                  onBlur={field.handleBlur}
                                  onChange={(event) => {
                                    clearServerError(multiValuedPath);
                                    field.handleChange(
                                      event.target.value === "true",
                                    );
                                  }}
                                >
                                  <option value="false">No</option>
                                  <option value="true">Yes</option>
                                </select>
                                <FieldFeedback>
                                  {message && (
                                    <FieldMessage
                                      id={`${multiValuedPath}-error`}
                                      role="alert"
                                    >
                                      {message}
                                    </FieldMessage>
                                  )}
                                </FieldFeedback>
                              </Field>
                            );
                          }}
                        </form.Field>
                        {attribute.type === "DICTIONARY" && (
                          <form.Field name={dictionaryIdPath}>
                            {(field) => {
                              const message =
                                serverFieldErrors[dictionaryIdPath]?.join(
                                  " ",
                                ) ??
                                (field.state.meta.isTouched
                                  ? validationMessage(field.state.meta.errors)
                                  : undefined);
                              return (
                                <Field>
                                  Dictionary ID
                                  <input
                                    type="number"
                                    min="1"
                                    aria-invalid={Boolean(message)}
                                    aria-describedby={
                                      message
                                        ? `${dictionaryIdPath}-error`
                                        : undefined
                                    }
                                    value={field.state.value?.toString() ?? ""}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => {
                                      clearServerError(dictionaryIdPath);
                                      field.handleChange(
                                        event.target.value
                                          ? Number(event.target.value)
                                          : null,
                                      );
                                    }}
                                  />
                                  <FieldFeedback>
                                    {message && (
                                      <FieldMessage
                                        id={`${dictionaryIdPath}-error`}
                                        role="alert"
                                      >
                                        {message}
                                      </FieldMessage>
                                    )}
                                  </FieldFeedback>
                                </Field>
                              );
                            }}
                          </form.Field>
                        )}
                      </AttributeGrid>
                      {!attribute.id && (
                        <Button
                          type="button"
                          data-variant="danger"
                          onClick={() => {
                            clearServerError();
                            form.setFieldValue(
                              "attributeDefinitions",
                              (current) =>
                                current.filter(
                                  (_, itemIndex) => itemIndex !== index,
                                ),
                            );
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </AttributeEditor>
                  );
                })}
                <Actions>
                  <Button
                    type="button"
                    data-variant="secondary"
                    onClick={() => {
                      clearServerError();
                      form.setFieldValue("attributeDefinitions", (current) => [
                        ...current,
                        {
                          code: "",
                          name: "",
                          type: "TEXT",
                          requirement: "OPTIONAL",
                          multiValued: false,
                        },
                      ]);
                    }}
                  >
                    Add attribute
                  </Button>
                </Actions>
              </FormSection>
              <Actions style={{ marginTop: 20 }}>
                <Button
                  type="submit"
                  disabled={
                    addCategory.isPending ||
                    editCategory.isPending ||
                    form.state.isSubmitting
                  }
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
