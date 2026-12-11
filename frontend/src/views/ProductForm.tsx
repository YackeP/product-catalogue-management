import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm, useSelector } from "@tanstack/react-form";
import { z } from "zod";
import { getCategory } from "../gen/clients/getCategory";
import {
  getAllProductsQueryKey,
  getProductQueryKey,
  useAddProduct,
  useEditProduct,
  useGetCategoryTree,
  useGetProduct,
} from "../gen/hooks";
import type {
  AttributeDefinitionDto,
  CategoryDto,
  ProductAttributeDto,
} from "../gen/types";
import {
  mapApiValidationError,
  validationMessage,
} from "../utils/formValidation";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import {
  Actions,
  Button,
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
  BreadcrumbSeparator,
  Breadcrumbs,
  Eyebrow,
  Notice,
  Page,
  SectionBody,
  SectionCard,
  SectionDescription,
  SectionHeader,
  SectionTitle,
  Subtitle,
  Title,
} from "./Common.styles";

type Props = {
  productId?: string;
};

type Attribute = {
  id: number;
  code: string;
  name: string;
  type: "TEXT" | "NUMBER" | "BOOLEAN" | "DICTIONARY";
  requirement: "OPTIONAL" | "REQUIRED_DRAFT" | "REQUIRED";
  multiValued: boolean;
  dictionaryId?: number | null;
  dictionaryName?: string | null;
};

type ProductFormValues = {
  ean: string;
  name: string;
  categoryId: string;
  status: "DRAFT" | "ACTIVE";
  attributeValues: Record<string, string[]>;
};

function mapDefinition(
  definition: AttributeDefinitionDto | ProductAttributeDto,
): Attribute {
  return {
    id: "definitionId" in definition ? definition.definitionId : definition.id,
    code: definition.code,
    name: definition.name,
    type: definition.type,
    requirement: definition.requirement,
    multiValued: definition.multiValued,
    dictionaryId: definition.dictionaryId,
    dictionaryName: definition.dictionaryName,
  };
}

function ensureAttributeValues(
  values: ProductFormValues["attributeValues"],
  attributes: Attribute[],
): ProductFormValues["attributeValues"] {
  const updated = { ...values };
  attributes.forEach((attribute) => {
    updated[String(attribute.id)] ??= [];
  });
  return updated;
}

function categoryName(nodes: CategoryDto[] | undefined, id: string): string {
  const find = (items: CategoryDto[]): string | undefined => {
    for (const item of items) {
      if (String(item.id) === id) return item.name;
      const nested = find(item.children);
      if (nested) return `${item.name} > ${nested}`;
    }
    return undefined;
  };
  return find(nodes ?? []) ?? "Category";
}

function ProductForm({ productId }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: categoryTree } = useGetCategoryTree();
  const existing = useGetProduct(
    { path: { productId: Number(productId ?? "0") } },
    {
      query: {
        enabled: Boolean(productId),
        refetchInterval: productId ? 30_000 : false,
      },
    },
  );
  const addProduct = useAddProduct();
  const editProduct = useEditProduct();

  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string[]>
  >({});
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [loadError, setLoadError] = useState("");
  const [loadingAttributes, setLoadingAttributes] = useState(false);
  const productSchema = useMemo(
    () =>
      z
        .object({
          ean: z
            .string()
            .trim()
            .regex(/^\d{13}$/, "EAN must contain exactly 13 digits."),
          name: z.string().trim().min(1, "Product name is required."),
          categoryId: z
            .string()
            .min(1, "Category is required.")
            .refine(
              (value) => Number.isInteger(Number(value)) && Number(value) > 0,
              "Select a valid category.",
            ),
          status: z.enum(["DRAFT", "ACTIVE"]),
          attributeValues: z.record(z.string(), z.array(z.string())),
        })
        .superRefine((value, context) => {
          for (const attribute of attributes) {
            const key = String(attribute.id);
            const attributeValues = value.attributeValues[key] ?? [];
            const requiredForActivation =
              value.status === "ACTIVE" &&
              (attribute.requirement === "REQUIRED" ||
                (!productId && attribute.requirement === "REQUIRED_DRAFT"));
            const requiredForDraftCreation =
              !productId &&
              value.status === "DRAFT" &&
              attribute.requirement === "REQUIRED_DRAFT";
            const path = ["attributeValues", key];

            if (
              (requiredForActivation || requiredForDraftCreation) &&
              attributeValues.length === 0
            ) {
              context.addIssue({
                code: "custom",
                path,
                message: requiredForActivation
                  ? `${attribute.name} is required to set the product to Active.`
                  : `${attribute.name} is required when creating a product.`,
              });
            }
            if (!attribute.multiValued && attributeValues.length > 1) {
              context.addIssue({
                code: "custom",
                path,
                message: `${attribute.name} accepts only one value.`,
              });
            }
            if (
              attribute.type === "NUMBER" &&
              attributeValues.some(
                (item) =>
                  !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(
                    item.trim(),
                  ),
              )
            ) {
              context.addIssue({
                code: "custom",
                path,
                message: `${attribute.name} must be a number.`,
              });
            }
            if (
              attribute.type === "BOOLEAN" &&
              attributeValues.some(
                (item) => item !== "true" && item !== "false",
              )
            ) {
              context.addIssue({
                code: "custom",
                path,
                message: `${attribute.name} must be yes or no.`,
              });
            }
            if (attributeValues.some((item) => item.length > 1000)) {
              context.addIssue({
                code: "custom",
                path,
                message: `${attribute.name} values must not exceed 1000 characters.`,
              });
            }
          }
        }),
    [attributes, productId],
  );

  const resolveProductField = (field: string | null, message: string) => {
    if (field === null) {
      const requiredAttribute =
        /^Required attribute '(.+)' must have a value$/.exec(message);
      const requiredDefinition = attributes.find(
        (item) =>
          requiredAttribute &&
          (item.code.toLowerCase() === requiredAttribute[1]?.toLowerCase() ||
            item.name.toLowerCase() === requiredAttribute[1]?.toLowerCase()),
      );
      if (requiredDefinition) {
        return `attributeValues.${requiredDefinition.id}`;
      }
      if (message === "Product EAN already exists") return "ean";
      const missingCategory = /^Category not found: (\d+)$/.exec(message);
      if (
        missingCategory &&
        missingCategory[1] === form.getFieldValue("categoryId")
      ) {
        return "categoryId";
      }
      const dictionaryMessage =
        /^Value is not in the dictionary for attribute: (.+)$/.exec(message);
      const attribute = attributes.find(
        (item) =>
          dictionaryMessage &&
          item.code.toLowerCase() === dictionaryMessage[1]?.toLowerCase(),
      );
      return attribute ? `attributeValues.${attribute.id}` : undefined;
    }
    const normalized = field.replace(/\[(\d+)\]/g, ".$1");
    if (["ean", "name", "categoryId", "status"].includes(normalized)) {
      return normalized;
    }
    const attributeValueMatch = /^attributeValues\.(\d+)(?:\..*)?$/.exec(
      normalized,
    );
    return attributeValueMatch &&
      attributes.some(
        (attribute) => String(attribute.id) === attributeValueMatch[1],
      )
      ? `attributeValues.${attributeValueMatch[1]}`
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

  const defaultValues = useMemo<ProductFormValues>(
    () =>
      productId && existing.data
        ? {
            ean: existing.data.ean,
            name: existing.data.name,
            categoryId: String(
              existing.data.categories.at(-1)?.id ?? "",
            ),
            status: existing.data.status,
            attributeValues: Object.fromEntries(
              existing.data.attributes.map((attribute) => [
                String(attribute.definitionId),
                attribute.values ?? [],
              ]),
            ),
          }
        : {
            ean: "",
            name: "",
            categoryId: "",
            status: "DRAFT",
            attributeValues: {},
          },
    [existing.data, productId],
  );
  const form = useForm({
    defaultValues,
    validators: {
      onChange: productSchema,
      onBlur: productSchema,
      onSubmit: productSchema,
    },
    onSubmit: async ({ value }) => {
      clearServerError();
      const body = {
        ean: value.ean.trim(),
        name: value.name.trim(),
        categoryId: Number(value.categoryId),
        status: value.status,
        attributeValues: Object.fromEntries(
          Object.entries(value.attributeValues).filter(
            ([, attributeValues]) => attributeValues.length > 0,
          ),
        ),
      };

      try {
        if (productId) {
          const updatedProduct = await editProduct.mutateAsync({
            path: { productId: Number(productId) },
            body,
          });
          queryClient.setQueryData(
            getProductQueryKey({ path: { productId: Number(productId) } }),
            updatedProduct,
          );
        } else {
          await addProduct.mutateAsync({ body });
        }
        await queryClient.invalidateQueries({
          queryKey: getAllProductsQueryKey(),
        });
        if (productId) {
          await navigate({
            to: "/products/$productId",
            params: { productId },
          });
        } else {
          await navigate({ to: "/products" });
        }
      } catch (caught) {
        const validation = mapApiValidationError(
          caught,
          resolveProductField,
          "Unable to save product.",
        );
        setServerFieldErrors(validation.fieldErrors);
        setFormErrors(validation.formErrors);
      }
    },
  });
  const categoryId = useSelector(
    form.store,
    (state) => state.values.categoryId,
  );
  const status = useSelector(form.store, (state) => state.values.status);

  useEffect(() => {
    if (!categoryId) {
      setAttributes([]);
      setLoadError("");
      setLoadingAttributes(false);
      return;
    }
    if (
      productId &&
      existing.data &&
      String(existing.data.categories.at(-1)?.id) === categoryId
    ) {
      const loadedAttributes = existing.data.attributes.map(mapDefinition);
      form.setFieldValue("attributeValues", (current) =>
        ensureAttributeValues(current, loadedAttributes),
      );
      setAttributes(loadedAttributes);
      setLoadError("");
      setLoadingAttributes(false);
      return;
    }

    setAttributes([]);
    setLoadError("");
    setLoadingAttributes(true);
    let cancelled = false;
    const loadDefinitions = async () => {
      const definitions: AttributeDefinitionDto[] = [];
      let currentId: number | null = Number(categoryId);
      while (currentId !== null) {
        const detail = await getCategory({
          path: { categoryId: currentId },
        }).unwrap();
        definitions.unshift(...detail.attributeDefinitions);
        currentId = detail.parentId ?? null;
      }
      if (!cancelled) {
        const unique = new Map(
          definitions.map((definition) => [String(definition.id), definition]),
        );
        const loadedAttributes = [...unique.values()].map(mapDefinition);
        form.setFieldValue("attributeValues", (current) =>
          ensureAttributeValues(current, loadedAttributes),
        );
        setAttributes(loadedAttributes);
        setLoadError("");
        setLoadingAttributes(false);
      }
    };

    loadDefinitions().catch((caught: unknown) => {
      if (!cancelled) {
        setLoadError(
          caught instanceof Error
            ? `Unable to load category attributes: ${caught.message}`
            : "Unable to load category attributes.",
        );
        setLoadingAttributes(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [categoryId, existing.data, form, productId]);

  const categories = useMemo(
    () => flattenCategoryOptions(categoryTree),
    [categoryTree],
  );

  if (productId && existing.isPending) return <Page>Loading product…</Page>;
  if (productId && existing.isError) {
    return (
      <Page>
        <ErrorBox role="alert">
          Unable to load product: {existing.error.message}
        </ErrorBox>
      </Page>
    );
  }

  return (
    <Page>
      <Breadcrumbs aria-label="Breadcrumb">
        <Link to="/products">Products</Link>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <span>{productId ? "Edit product" : "New product"}</span>
      </Breadcrumbs>
      <Header>
        <div>
          <Eyebrow>{productId ? "Product settings" : "New record"}</Eyebrow>
          <Title>{productId ? "Edit product" : "Create product"}</Title>
          <Subtitle>
            Required attributes apply from the selected category and its
            ancestors.
            {productId ? " Attribute rules refresh every 30 seconds." : ""}
          </Subtitle>
        </div>
        <HeaderActions>
          <Button
            type="button"
            data-variant="secondary"
            onClick={() => void navigate({ to: "/products" })}
          >
            Cancel
          </Button>
        </HeaderActions>
      </Header>
      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Product configuration</SectionTitle>
            <SectionDescription>
              Enter product identifiers, choose a category and provide its
              attribute values.
            </SectionDescription>
          </div>
        </SectionHeader>
        <SectionBody>
          {loadError && <ErrorBox role="alert">{loadError}</ErrorBox>}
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
                <FormSectionTitle>Product information</FormSectionTitle>
                <FormSectionDescription>
                  Name, EAN, category and publication status.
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
                          id="product-name"
                          aria-invalid={Boolean(message)}
                          aria-describedby={
                            message ? "product-name-error" : undefined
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
                              id="product-name-error"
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
                <form.Field name="ean">
                  {(field) => {
                    const message =
                      serverFieldErrors.ean?.join(" ") ??
                      (field.state.meta.isTouched
                        ? validationMessage(field.state.meta.errors)
                        : undefined);
                    return (
                      <Field>
                        EAN
                        <input
                          id="product-ean"
                          inputMode="numeric"
                          aria-invalid={Boolean(message)}
                          aria-describedby={
                            message ? "product-ean-error" : undefined
                          }
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) => {
                            clearServerError("ean");
                            field.handleChange(event.target.value);
                          }}
                        />
                        <FieldFeedback>
                          {message && (
                            <FieldMessage
                              id="product-ean-error"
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
                <form.Field name="categoryId">
                  {(field) => {
                    const message =
                      serverFieldErrors.categoryId?.join(" ") ??
                      (field.state.meta.isTouched
                        ? validationMessage(field.state.meta.errors)
                        : undefined);
                    return (
                      <Field>
                        Category
                        <select
                          id="product-category"
                          aria-invalid={Boolean(message)}
                          aria-describedby={
                            message ? "product-category-error" : undefined
                          }
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) => {
                            clearServerError();
                            field.handleChange(event.target.value);
                          }}
                        >
                          <option value="">Select a category</option>
                          {categories.map((category) => (
                            <option
                              key={String(category.id)}
                              value={String(category.id)}
                            >
                              {category.path}
                            </option>
                          ))}
                        </select>
                        <FieldFeedback>
                          {message && (
                            <FieldMessage
                              id="product-category-error"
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
                <form.Field name="status">
                  {(field) => {
                    const message =
                      serverFieldErrors.status?.join(" ") ??
                      (field.state.meta.isTouched
                        ? validationMessage(field.state.meta.errors)
                        : undefined);
                    return (
                      <Field>
                        Status
                        <select
                          id="product-status"
                          aria-invalid={Boolean(message)}
                          aria-describedby={
                            message ? "product-status-error" : undefined
                          }
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) => {
                            clearServerError();
                            field.handleChange(
                              event.target.value === "ACTIVE"
                                ? "ACTIVE"
                                : "DRAFT",
                            );
                          }}
                        >
                          <option value="DRAFT">Draft</option>
                          <option value="ACTIVE">Active</option>
                        </select>
                        <FieldFeedback>
                          {message && (
                            <FieldMessage
                              id="product-status-error"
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

            {attributes.length > 0 && (
              <FormSection>
                <FormSectionHeading>
                  <FormSectionTitle>Category attributes</FormSectionTitle>
                  <FormSectionDescription>
                    Values required by this category are marked with an
                    asterisk.
                  </FormSectionDescription>
                </FormSectionHeading>
                {attributes.some(
                  (attribute) => attribute.type === "DICTIONARY",
                ) && (
                  <Notice>
                    Dictionary values can be entered, but searchable dictionary
                    lookup and adding a dictionary value are not available in
                    the current API.
                  </Notice>
                )}
                <FormGrid>
                  {attributes.map((attribute) => {
                    const key = String(attribute.id);
                    const fieldPath =
                      `attributeValues.${key}` as `attributeValues.${string}`;
                    const isRequired =
                      (status === "ACTIVE" &&
                        attribute.requirement === "REQUIRED") ||
                      (!productId &&
                        attribute.requirement === "REQUIRED_DRAFT");
                    const validateOnActivation =
                      status === "ACTIVE" &&
                      (attribute.requirement === "REQUIRED" ||
                        (!productId &&
                          attribute.requirement === "REQUIRED_DRAFT"));
                    return (
                      <form.Field key={key} name={fieldPath}>
                        {(field) => {
                          const values = field.state.value ?? [];
                          const message =
                            serverFieldErrors[fieldPath]?.join(" ") ??
                            (field.state.meta.isTouched || validateOnActivation
                              ? validationMessage(field.state.meta.errors)
                              : undefined);
                          const errorId = `attribute-${key}-error`;
                          const warningId = `attribute-${key}-warning`;
                          const hasMigrationWarning =
                            Boolean(productId) &&
                            attribute.requirement === "REQUIRED_DRAFT";
                          const describedBy = [
                            message ? errorId : undefined,
                            hasMigrationWarning ? warningId : undefined,
                          ]
                            .filter(Boolean)
                            .join(" ");
                          const updateValues = (next: string[]) => {
                            clearServerError(fieldPath);
                            field.handleChange(next);
                          };
                          return (
                            <Field>
                              {attribute.name}
                              {isRequired ? " *" : ""}
                              {attribute.type === "BOOLEAN" &&
                              attribute.multiValued ? (
                                <>
                                  <span>
                                    <input
                                      type="checkbox"
                                      aria-required={isRequired}
                                      aria-invalid={Boolean(message)}
                                      aria-describedby={
                                        describedBy || undefined
                                      }
                                      data-warning={
                                        hasMigrationWarning ? "true" : undefined
                                      }
                                      checked={values.includes("true")}
                                      onBlur={field.handleBlur}
                                      onChange={(event) => {
                                        const next = new Set(field.state.value);
                                        if (event.target.checked)
                                          next.add("true");
                                        else next.delete("true");
                                        updateValues([...next]);
                                      }}
                                    />
                                    <span>Yes</span>
                                  </span>
                                  <span>
                                    <input
                                      type="checkbox"
                                      aria-required={isRequired}
                                      aria-invalid={Boolean(message)}
                                      aria-describedby={
                                        describedBy || undefined
                                      }
                                      data-warning={
                                        hasMigrationWarning ? "true" : undefined
                                      }
                                      checked={values.includes("false")}
                                      onBlur={field.handleBlur}
                                      onChange={(event) => {
                                        const next = new Set(field.state.value);
                                        if (event.target.checked)
                                          next.add("false");
                                        else next.delete("false");
                                        updateValues([...next]);
                                      }}
                                    />
                                    <span>No</span>
                                  </span>
                                </>
                              ) : attribute.type === "BOOLEAN" ? (
                                <select
                                  aria-required={isRequired}
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={describedBy || undefined}
                                  data-warning={
                                    hasMigrationWarning ? "true" : undefined
                                  }
                                  value={values[0] ?? ""}
                                  onBlur={field.handleBlur}
                                  onChange={(event) =>
                                    updateValues(
                                      event.target.value
                                        ? [event.target.value]
                                        : [],
                                    )
                                  }
                                >
                                  <option value="">Not set</option>
                                  <option value="true">Yes</option>
                                  <option value="false">No</option>
                                </select>
                              ) : (
                                <input
                                  type={
                                    attribute.type === "NUMBER" &&
                                    !attribute.multiValued
                                      ? "number"
                                      : "text"
                                  }
                                  aria-required={isRequired}
                                  aria-invalid={Boolean(message)}
                                  aria-describedby={describedBy || undefined}
                                  data-warning={
                                    hasMigrationWarning ? "true" : undefined
                                  }
                                  value={values.join(", ")}
                                  onBlur={field.handleBlur}
                                  onChange={(event) =>
                                    updateValues(
                                      event.target.value
                                        .split(",")
                                        .map((item) => item.trim())
                                        .filter(Boolean),
                                    )
                                  }
                                  placeholder={
                                    attribute.multiValued
                                      ? "Enter multiple values separated by commas"
                                      : attribute.type === "DICTIONARY"
                                        ? (attribute.dictionaryName ??
                                          undefined)
                                        : undefined
                                  }
                                />
                              )}
                              <FieldFeedback>
                                {message && (
                                  <FieldMessage id={errorId} role="alert">
                                    {message}
                                  </FieldMessage>
                                )}
                                {hasMigrationWarning && (
                                  <FieldMessage
                                    id={warningId}
                                    role="note"
                                    $tone="warning"
                                  >
                                    Migration: this attribute is not required
                                    when editing an existing product.
                                  </FieldMessage>
                                )}
                              </FieldFeedback>
                            </Field>
                          );
                        }}
                      </form.Field>
                    );
                  })}
                </FormGrid>
              </FormSection>
            )}

            {attributes.length === 0 && categoryId && (
              <Notice>
                {loadingAttributes
                  ? `Loading attributes for ${categoryName(categoryTree, categoryId)}…`
                  : `No attributes are defined for ${categoryName(categoryTree, categoryId)}.`}
              </Notice>
            )}

            <Actions style={{ marginTop: 24 }}>
              <Button
                type="submit"
                disabled={
                  addProduct.isPending ||
                  editProduct.isPending ||
                  loadingAttributes ||
                  Boolean(loadError) ||
                  form.state.isSubmitting
                }
              >
                {productId ? "Save changes" : "Create product"}
              </Button>
            </Actions>
          </form>
        </SectionBody>
      </SectionCard>
    </Page>
  );
}

export default ProductForm;
