import { Heading, Role } from "@ariakit/react";
import styled from "styled-components";
import type { ProductStatus } from "../types/product";

export const MainContent = styled(Role.main)`
  margin: 0 auto;
  max-width: 1440px;
  padding: 52px clamp(24px, 6vw, 88px) 72px;

  @media (max-width: 640px) {
    padding: 36px 16px 48px;
  }
`;

export const PageHeading = styled(Role.div)`
  align-items: flex-end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 28px;

  @media (max-width: 640px) {
    align-items: flex-start;
  }
`;

export const PageIntro = styled(Role.div)``;

export const Eyebrow = styled(Role.p)`
  color: #64708a;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  margin: 0 0 9px;
`;

export const PageTitle = styled(Heading)`
  color: #20232b;
  font-size: 32px;
  font-weight: 650;
  letter-spacing: -0.035em;
  line-height: 1.2;
  margin: 0;

  @media (max-width: 640px) {
    font-size: 28px;
  }
`;

export const PageDescription = styled(Role.p)`
  color: #707789;
  font-size: 14px;
  margin: 9px 0 0;
`;

export const ProductCount = styled(Role.span)`
  background: #f1f3f7;
  border-radius: 999px;
  color: #525a6b;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 3px;
  padding: 7px 11px;
  white-space: nowrap;

  @media (max-width: 640px) {
    margin-top: 20px;
  }
`;

export const TableCard = styled(Role.section)`
  background: #fff;
  border: 1px solid #e5e8ef;
  border-radius: 12px;
  box-shadow: 0 8px 26px rgb(26 36 65 / 4%);
  overflow: hidden;
`;

export const RequestMessage = styled(Role.div)`
  color: #697181;
  font-size: 14px;
  padding: 32px 20px;
`;

export const TableScroll = styled(Role.div)`
  overflow-x: auto;
`;

export const ProductTable = styled(Role.table)`
  border-collapse: collapse;
  min-width: 900px;
  text-align: left;
  width: 100%;
`;

export const TableHead = styled(Role.thead)``;

export const TableBody = styled(Role.tbody)``;

export const TableRow = styled(Role.tr)`
  &:hover {
    background: #fcfcfe;
  }

  &:last-child > td {
    border-bottom: 0;
  }
`;

export const TableHeaderCell = styled(Role.th)`
  background: #fafbfc;
  border-bottom: 1px solid #e8eaf0;
  color: #72798a;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.045em;
  padding: 13px 20px;
  text-align: left;
  text-transform: uppercase;
  white-space: nowrap;
`;

export const TableCell = styled(Role.td)`
  border-bottom: 1px solid #eef0f4;
  color: #434a58;
  font-size: 13px;
  padding: 17px 20px;
  white-space: nowrap;
`;

export const ProductName = styled(TableCell)`
  color: #252a35;
  font-weight: 600;
  min-width: 230px;
`;

export const ProductEan = styled(TableCell)`
  color: #626a79;
  font-variant-numeric: tabular-nums;
`;

export const CategoryPath = styled(TableCell)`
  color: #626a79;
  min-width: 230px;

  a {
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    color: #3157c8;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

export const UnavailableValue = styled(TableCell)`
  color: #9298a4;
`;

export const StatusBadge = styled(Role.span)<{ $status?: ProductStatus }>`
  align-items: center;
  background: ${({ $status }) =>
    $status === "ACTIVE" ? "#eaf6ef" : "#f1f2f5"};
  border-radius: 999px;
  color: ${({ $status }) =>
    $status === "ACTIVE"
      ? "#287044"
      : $status === "DRAFT"
        ? "#626a79"
        : "#7a8190"};
  display: inline-flex;
  font-size: 11px;
  font-weight: 650;
  gap: 6px;
  padding: 5px 9px;
`;

export const StatusIndicator = styled(Role.span)`
  background: currentColor;
  border-radius: 50%;
  height: 6px;
  width: 6px;
`;

export const ModifiedDate = styled(TableCell)`
  font-variant-numeric: tabular-nums;
`;

export const ModifiedTime = styled(Role.span)`
  color: #89909d;
  margin-left: 8px;
`;

export const TableFooter = styled(Role.footer)`
  align-items: center;
  background: #fff;
  border-top: 1px solid #e8eaf0;
  color: #697181;
  display: flex;
  font-size: 12px;
  justify-content: space-between;
  padding: 14px 20px;

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }
`;

export const FooterText = styled(Role.span)``;

export const DemoNote = styled(FooterText)`
  color: #9298a4;
`;
