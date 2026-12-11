import { Fragment } from "react";
import { Link } from "@tanstack/react-router";
import styled from "styled-components";

type CategoryLinkItem = {
  id: number;
  name: string;
};

type Props = {
  categories: readonly CategoryLinkItem[];
  separator?: string;
};

const CategoryPath = styled.span`
  align-items: center;
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Separator = styled.span`
  color: #b4bac5;
`;

export function CategoryPathLinks({ categories, separator = "/" }: Props) {
  return (
    <CategoryPath>
      {categories.map((category, index) => (
        <Fragment key={String(category.id)}>
          {index > 0 && <Separator aria-hidden="true">{separator}</Separator>}
          <Link
            to="/categories/$categoryId"
            params={{ categoryId: String(category.id) }}
          >
            {category.name}
          </Link>
        </Fragment>
      ))}
    </CategoryPath>
  );
}
