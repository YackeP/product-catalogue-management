import { css } from "styled-components";

export const categoryLinkStyles = css`
  &:link,
  &:visited {
    color: #3157c8;
    text-decoration: none;
  }

  &:hover {
    color: #24439b;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;
