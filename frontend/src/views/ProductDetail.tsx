import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import styled from "styled-components";
import { useDeleteProduct, useGetProduct } from "../gen/hooks";
import { getAllProductsQueryKey } from "../gen/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { apiErrorMessage } from "../utils/apiErrorMessage";
import {
  Actions,
  Button,
  Card,
  ErrorBox,
  Header,
  Page,
  Subtitle,
  Title,
} from "./Common.styles";

const Details = styled.dl`
  display: grid;
  gap: 14px;
  grid-template-columns: 180px 1fr;
  margin: 0;

  dt {
    color: #7a8190;
    font-size: 12px;
  }

  dd {
    margin: 0;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
`;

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
        <ErrorBox role="alert">Unable to load product: {error.message}</ErrorBox>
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

  return (
    <Page>
      <Header>
        <div>
          <Title>{data.name}</Title>
          <Subtitle>Product details</Subtitle>
        </div>
        <Actions>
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
        </Actions>
      </Header>
      <Card>
        {actionError && <ErrorBox role="alert">{actionError}</ErrorBox>}
        <Details>
          <dt>EAN</dt>
          <dd>{data.ean}</dd>
          <dt>Status</dt>
          <dd>{data.status}</dd>
          <dt>Category</dt>
          <dd>{data.categories.map((category) => category.name).join(" > ")}</dd>
          <dt>Required attributes</dt>
          <dd>{filled}/{required}</dd>
          <dt>Last modified</dt>
          <dd>{new Date(data.lastModifiedAt).toLocaleString()}</dd>
          <dt>Attributes</dt>
          <dd>
            {data.attributes.length > 0 ? (
              data.attributes.map((attribute) => (
                <div key={String(attribute.definitionId)}>
                  <strong>{attribute.name}</strong>: {attribute.values.join(", ") || "—"}
                </div>
              ))
            ) : (
              "No applicable attributes"
            )}
          </dd>
        </Details>
        {lastCategory && (
          <Actions style={{ marginTop: 20 }}>
            <Link
              to="/categories/$categoryId"
              params={{ categoryId: String(lastCategory.id) }}
            >
              View category
            </Link>
          </Actions>
        )}
      </Card>
    </Page>
  );
}

export default ProductDetail;
