import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { getCategory } from "../gen/clients/getCategory";
import {
  getAllProductsQueryKey,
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
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { flattenCategoryOptions } from "../utils/categoryOptions";
import {
  Actions,
  Button,
  ErrorBox,
  Field,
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

  const [ean, setEan] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE">("DRAFT");
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [values, setValues] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!productId || !existing.data || initialized) return;
    setEan(existing.data.ean);
    setName(existing.data.name);
    setStatus(existing.data.status);
    setCategoryId(String(existing.data.categories.at(-1)?.id ?? ""));
    setValues(
      Object.fromEntries(
        existing.data.attributes.map((attribute) => [
          String(attribute.definitionId),
          attribute.values,
        ]),
      ),
    );
    setInitialized(true);
  }, [productId, existing.data, initialized]);

  useEffect(() => {
    if (!categoryId) {
      setAttributes([]);
      return;
    }
    if (
      productId &&
      existing.data &&
      String(existing.data.categories.at(-1)?.id) === categoryId
    ) {
      setAttributes(existing.data.attributes.map(mapDefinition));
      return;
    }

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
        setAttributes([...unique.values()].map(mapDefinition));
      }
    };

    loadDefinitions().catch((caught: unknown) => {
      if (!cancelled) {
        setError(
          caught instanceof Error
            ? `Unable to load category attributes: ${caught.message}`
            : "Unable to load category attributes.",
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [categoryId, existing.data, productId]);

  const categories = useMemo(
    () => flattenCategoryOptions(categoryTree),
    [categoryTree],
  );

  const setAttributeValue = (attributeId: number, raw: string) => {
    setValues((current) => ({
      ...current,
      [String(attributeId)]: raw
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    }));
  };

  const validate = () => {
    const errors: string[] = [];
    if (!ean.trim()) errors.push("EAN is required.");
    if (!name.trim()) errors.push("Name is required.");
    if (!categoryId) errors.push("Category is required.");

    for (const attribute of attributes) {
      const attributeValues = values[String(attribute.id)] ?? [];
      const required =
        (status === "ACTIVE" && attribute.requirement === "REQUIRED") ||
        (!productId && attribute.requirement === "REQUIRED_DRAFT");
      if (required && attributeValues.length === 0) {
        errors.push(`"${attribute.name}" is required.`);
      }
      if (!attribute.multiValued && attributeValues.length > 1) {
        errors.push(`"${attribute.name}" accepts only one value.`);
      }
      if (
        attribute.type === "NUMBER" &&
        attributeValues.some((value) => !Number.isFinite(Number(value)))
      ) {
        errors.push(`"${attribute.name}" must be a number.`);
      }
      if (
        attribute.type === "BOOLEAN" &&
        attributeValues.some((value) => value !== "true" && value !== "false")
      ) {
        errors.push(`"${attribute.name}" must be yes or no.`);
      }
    }
    return errors;
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(" "));
      return;
    }

    setError("");
    const body = {
      ean: ean.trim(),
      name: name.trim(),
      categoryId: Number(categoryId),
      status,
      attributeValues: Object.fromEntries(
        Object.entries(values).filter(
          ([, attributeValues]) => attributeValues.length > 0,
        ),
      ),
    };

    try {
      if (productId) {
        await editProduct.mutateAsync({
          path: { productId: Number(productId) },
          body,
        });
      } else {
        await addProduct.mutateAsync({ body });
      }
      await queryClient.invalidateQueries({
        queryKey: getAllProductsQueryKey(),
      });
      await navigate({ to: "/products" });
    } catch (caught) {
      setError(apiErrorMessage(caught, "Unable to save product."));
    }
  };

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
          {error && <ErrorBox role="alert">{error}</ErrorBox>}
          <form onSubmit={(event) => void save(event)}>
            <FormSection>
              <FormSectionHeading>
                <FormSectionTitle>Product information</FormSectionTitle>
                <FormSectionDescription>
                  Name, EAN, category and publication status.
                </FormSectionDescription>
              </FormSectionHeading>
              <FormGrid>
                <Field>
                  Name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </Field>
                <Field>
                  EAN
                  <input
                    value={ean}
                    onChange={(event) => setEan(event.target.value)}
                    required
                  />
                </Field>
                <Field>
                  Category
                  <select
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    required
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
                </Field>
                <Field>
                  Status
                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(
                        event.target.value === "ACTIVE" ? "ACTIVE" : "DRAFT",
                      )
                    }
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                  </select>
                </Field>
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
                    const isRequired =
                      (status === "ACTIVE" &&
                        attribute.requirement === "REQUIRED") ||
                      (!productId &&
                        attribute.requirement === "REQUIRED_DRAFT");
                    const key = String(attribute.id);
                    const inputValue = (values[key] ?? []).join(", ");
                    return (
                      <Field key={key}>
                        {attribute.name}
                        {isRequired ? " *" : ""}
                        {attribute.type === "BOOLEAN" &&
                        attribute.multiValued ? (
                          <>
                            <span>
                              <input
                                type="checkbox"
                                checked={(values[key] ?? []).includes("true")}
                                onChange={(event) => {
                                  const next = new Set(values[key] ?? []);
                                  if (event.target.checked) next.add("true");
                                  else next.delete("true");
                                  setValues((current) => ({
                                    ...current,
                                    [key]: [...next],
                                  }));
                                }}
                              />
                              <span>Yes</span>
                            </span>
                            <span>
                              <input
                                type="checkbox"
                                checked={(values[key] ?? []).includes("false")}
                                onChange={(event) => {
                                  const next = new Set(values[key] ?? []);
                                  if (event.target.checked) next.add("false");
                                  else next.delete("false");
                                  setValues((current) => ({
                                    ...current,
                                    [key]: [...next],
                                  }));
                                }}
                              />
                              <span>No</span>
                            </span>
                          </>
                        ) : attribute.type === "BOOLEAN" ? (
                          <select
                            value={values[key]?.[0] ?? ""}
                            onChange={(event) =>
                              setAttributeValue(
                                attribute.id,
                                event.target.value,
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
                            value={inputValue}
                            onChange={(event) =>
                              setAttributeValue(
                                attribute.id,
                                event.target.value,
                              )
                            }
                            placeholder={
                              attribute.multiValued
                                ? "Enter multiple values separated by commas"
                                : attribute.type === "DICTIONARY"
                                  ? (attribute.dictionaryName ?? undefined)
                                  : undefined
                            }
                          />
                        )}
                      </Field>
                    );
                  })}
                </FormGrid>
              </FormSection>
            )}

            {attributes.length === 0 && categoryId && (
              <Notice>
                No attributes are defined for{" "}
                {categoryName(categoryTree, categoryId)}.
              </Notice>
            )}

            <Actions style={{ marginTop: 24 }}>
              <Button
                type="submit"
                disabled={addProduct.isPending || editProduct.isPending}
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
