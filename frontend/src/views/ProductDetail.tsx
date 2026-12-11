import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useDeleteProduct, useGetProduct } from "../gen/hooks";
import { getAllProductsQueryKey } from "../gen/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { CategoryPathLinks } from "../components/CategoryPathLinks";
import {
  Actions,
  Button,
  AttributeMeta,
  AttributeName,
  AttributeTable,
  AttributeTableWrap,
  AttributeValue,
  BreadcrumbSeparator,
  Breadcrumbs,
  DetailGrid,
  DetailItem,
  DetailLabel,
  DetailValue,
  Eyebrow,
  ErrorBox,
  Header,
  HeaderActions,
  Page,
  ProgressFill,
  ProgressTrack,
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

type Props = {
  productId: string;
};

function ProductDetail({ productId }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");
  const { data, isPending, error, isError } = useGetProduct({
    path: { productId: Number(productId) },
  });
  const remove = useDeleteProduct();

  const deleteProduct = async () => {
    if (!data || !window.confirm(`Delete "${data.name}"?`)) return;
    setActionError("");
    try {
      await remove.mutateAsync({ path: { productId: Number(productId) } });
      await queryClient.invalidateQueries({
        queryKey: getAllProductsQueryKey(),
      });
      await navigate({ to: "/products" });
    } catch (caught) {
      setActionError(apiErrorMessage(caught, "Unable to delete product."));
    }
  };

  if (isPending) return <Page>Loading product…</Page>;
  if (isError) {
    return (
      <Page>
        <ErrorBox role="alert">
          Unable to load product: {error.message}
        </ErrorBox>
      </Page>
    );
  }
  if (!data) return <Page>Product not found.</Page>;

  const filled = data.attributes.filter(
    (attribute) =>
      attribute.requirement !== "OPTIONAL" && attribute.values.length > 0,
  ).length;
  const required = data.attributes.filter(
    (attribute) => attribute.requirement !== "OPTIONAL",
  ).length;
  const lastCategory = data.categories.at(-1);
  const completeness =
    required === 0 ? 100 : Math.round((filled / required) * 100);

  return (
    <Page>
      <Breadcrumbs aria-label="Breadcrumb">
        <Link to="/products">Products</Link>
        {data.categories.length > 0 && (
          <>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <CategoryPathLinks categories={data.categories} />
          </>
        )}
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <span>{data.name}</span>
      </Breadcrumbs>
      <Header>
        <div>
          <Eyebrow>Product details</Eyebrow>
          <Title>{data.name}</Title>
          <Subtitle>
            Catalogue record <span aria-label="product ID">#{data.id}</span>
          </Subtitle>
        </div>
        <HeaderActions>
          <Button
            data-variant="secondary"
            onClick={() =>
              void navigate({
                to: "/products/$productId/edit",
                params: { productId },
              })
            }
          >
            Edit
          </Button>
          <Button
            data-variant="danger"
            disabled={remove.isPending}
            onClick={() => void deleteProduct()}
          >
            Delete
          </Button>
        </HeaderActions>
      </Header>
      {actionError && <ErrorBox role="alert">{actionError}</ErrorBox>}

      <SummaryGrid>
        <SummaryCard>
          <SummaryLabel>Status</SummaryLabel>
          <SummaryValue>
            <StatusPill $tone={data.status === "ACTIVE" ? "green" : "gray"}>
              {data.status === "ACTIVE" ? "Active" : "Draft"}
            </StatusPill>
          </SummaryValue>
          <SummaryHint>Publication state</SummaryHint>
        </SummaryCard>
        <SummaryCard>
          <SummaryLabel>Required attributes</SummaryLabel>
          <SummaryValue>
            {filled} of {required} complete
          </SummaryValue>
          <ProgressTrack aria-label={`${completeness}% complete`}>
            <ProgressFill $value={completeness} />
          </ProgressTrack>
        </SummaryCard>
        <SummaryCard>
          <SummaryLabel>Category</SummaryLabel>
          <SummaryValue>
            {data.categories.at(-1)?.name ?? "Unassigned"}
          </SummaryValue>
          <SummaryHint>
            {data.categories.length > 0 ? (
              <CategoryPathLinks categories={data.categories} />
            ) : (
              "No category path"
            )}
          </SummaryHint>
        </SummaryCard>
        <SummaryCard>
          <SummaryLabel>Last modified</SummaryLabel>
          <SummaryValue>
            {new Date(data.lastModifiedAt).toLocaleDateString()}
          </SummaryValue>
          <SummaryHint>
            {new Date(data.lastModifiedAt).toLocaleTimeString()}
          </SummaryHint>
        </SummaryCard>
      </SummaryGrid>

      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Product information</SectionTitle>
            <SectionDescription>
              Identifiers and catalogue placement.
            </SectionDescription>
          </div>
        </SectionHeader>
        <SectionBody>
          <DetailGrid>
            <DetailItem>
              <DetailLabel>EAN</DetailLabel>
              <DetailValue>{data.ean}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Product ID</DetailLabel>
              <DetailValue>{data.id}</DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Publication status</DetailLabel>
              <DetailValue>
                {data.status === "ACTIVE" ? "Active" : "Draft"}
              </DetailValue>
            </DetailItem>
            <DetailItem>
              <DetailLabel>Category path</DetailLabel>
              <DetailValue>
                {data.categories.length > 0 ? (
                  <CategoryPathLinks
                    categories={data.categories}
                    separator=">"
                  />
                ) : (
                  "—"
                )}
              </DetailValue>
            </DetailItem>
          </DetailGrid>
        </SectionBody>
      </SectionCard>

      <SectionCard>
        <SectionHeader>
          <div>
            <SectionTitle>Attributes</SectionTitle>
            <SectionDescription>
              {data.attributes.length} applicable attribute
              {data.attributes.length === 1 ? "" : "s"} for this category.
            </SectionDescription>
          </div>
          <StatusPill>
            {filled}/{required} required complete
          </StatusPill>
        </SectionHeader>
        <SectionBody>
          {data.attributes.length > 0 ? (
            <AttributeTableWrap>
              <AttributeTable>
                <thead>
                  <tr>
                    <th scope="col">Attribute</th>
                    <th scope="col">Current value</th>
                    <th scope="col">Requirement</th>
                  </tr>
                </thead>
                <tbody>
                  {data.attributes.map((attribute) => (
                    <tr key={String(attribute.definitionId)}>
                      <td>
                        <AttributeName>{attribute.name}</AttributeName>
                        <AttributeMeta>
                          {attribute.code} · {attribute.type.toLowerCase()}
                          {attribute.multiValued ? " · multiple values" : ""}
                        </AttributeMeta>
                      </td>
                      <td>
                        <AttributeValue>
                          {attribute.values.length > 0
                            ? attribute.values.join(", ")
                            : "No value"}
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
                  ))}
                </tbody>
              </AttributeTable>
            </AttributeTableWrap>
          ) : (
            <DetailValue>No attributes apply to this product.</DetailValue>
          )}
        </SectionBody>
      </SectionCard>

      {lastCategory && (
        <Actions>
          <Link
            to="/categories/$categoryId"
            params={{ categoryId: String(lastCategory.id) }}
          >
            View category
          </Link>
        </Actions>
      )}
    </Page>
  );
}

export default ProductDetail;
