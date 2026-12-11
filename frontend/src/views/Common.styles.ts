import { css } from "styled-components";
import styled from "styled-components";

export const mobilePagePadding = css`
  @media (max-width: 640px) {
    padding: 36px 16px 48px;
  }
`;

export const Page = styled.main`
  margin: 0 auto;
  max-width: 1320px;
  padding: 42px clamp(24px, 5vw, 72px) 72px;

  ${mobilePagePadding}
`;

export const Header = styled.header`
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 20px;

  @media (max-width: 720px) {
    flex-direction: column;
  }
`;

export const Eyebrow = styled.p`
  color: #64708a;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.1em;
  margin: 0 0 8px;
  text-transform: uppercase;
`;

export const Title = styled.h1`
  color: #20232b;
  font-size: clamp(26px, 3vw, 34px);
  letter-spacing: -0.035em;
  line-height: 1.15;
  margin: 0;
`;

export const Subtitle = styled.p`
  color: #707789;
  font-size: 14px;
  line-height: 1.55;
  margin: 9px 0 0;
  max-width: 680px;
`;

export const Breadcrumbs = styled.nav`
  align-items: center;
  color: #9298a4;
  display: flex;
  flex-wrap: wrap;
  font-size: 12px;
  gap: 8px;
  margin-bottom: 18px;

  a {
    color: #64708a;
    text-decoration: none;
  }

  a:hover {
    color: #3157c8;
  }
`;

export const BreadcrumbSeparator = styled.span`
  color: #b4bac5;
`;

export const HeaderActions = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  justify-content: end;

  @media (max-width: 720px) {
    width: 100%;
  }
`;

export const Card = styled.section`
  background: #fff;
  border: 1px solid #e5e8ef;
  border-radius: 14px;
  box-shadow: 0 8px 26px rgb(26 36 65 / 4%);
  padding: 24px;

  @media (max-width: 640px) {
    padding: 18px;
  }
`;

export const SectionCard = styled(Card)`
  margin-bottom: 16px;
  padding: 0;
  overflow: hidden;
`;

export const SectionHeader = styled.div`
  align-items: flex-start;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;

  @media (max-width: 640px) {
    padding: 17px 18px;
  }
`;

export const SectionTitle = styled.h2`
  color: #262b36;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 0;
`;

export const SectionDescription = styled.p`
  color: #7a8190;
  font-size: 12px;
  line-height: 1.5;
  margin: 5px 0 0;
`;

export const SectionBody = styled.div`
  padding: 22px 24px;

  @media (max-width: 640px) {
    padding: 18px;
  }
`;

export const SummaryGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  margin-bottom: 16px;
`;

export const SummaryCard = styled(Card)`
  padding: 17px 18px;
`;

export const SummaryLabel = styled.p`
  color: #7a8190;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.05em;
  margin: 0 0 9px;
  text-transform: uppercase;
`;

export const SummaryValue = styled.div`
  color: #252a35;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.45;
  overflow-wrap: anywhere;
`;

export const SummaryHint = styled.p`
  color: #89909d;
  font-size: 12px;
  line-height: 1.45;
  margin: 5px 0 0;
`;

export const DetailGrid = styled.dl`
  display: grid;
  gap: 0 30px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const DetailItem = styled.div`
  border-bottom: 1px solid #f0f2f6;
  display: grid;
  gap: 6px;
  padding: 14px 0;

  &:last-child,
  &:nth-last-child(2):nth-child(odd) {
    border-bottom: 0;
  }
`;

export const DetailLabel = styled.dt`
  color: #7a8190;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.045em;
  text-transform: uppercase;
`;

export const DetailValue = styled.dd`
  color: #303541;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
`;

export const StatusPill = styled.span<{ $tone?: "green" | "amber" | "gray" }>`
  align-items: center;
  background: ${({ $tone }) =>
    $tone === "green" ? "#eaf6ef" : $tone === "amber" ? "#fff6e5" : "#f1f2f5"};
  border-radius: 999px;
  color: ${({ $tone }) =>
    $tone === "green" ? "#287044" : $tone === "amber" ? "#976511" : "#626a79"};
  display: inline-flex;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  padding: 7px 10px;
  white-space: nowrap;
  width: fit-content;
`;

export const ProgressTrack = styled.div`
  background: #edf0f5;
  border-radius: 999px;
  height: 7px;
  margin-top: 9px;
  overflow: hidden;
`;

export const ProgressFill = styled.div<{ $value: number }>`
  background: ${({ $value }) => ($value === 100 ? "#3c9b64" : "#5272d4")};
  border-radius: inherit;
  height: 100%;
  transition: width 180ms ease;
  width: ${({ $value }) => `${Math.max(0, Math.min(100, $value))}%`};
`;

export const AttributeTableWrap = styled.div`
  overflow-x: auto;
`;

export const AttributeTable = styled.table`
  border-collapse: collapse;
  min-width: 640px;
  text-align: left;
  width: 100%;

  th {
    background: #fafbfc;
    border-bottom: 1px solid #e8ebf1;
    color: #788091;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 11px 14px;
    text-transform: uppercase;
    white-space: nowrap;
  }

  td {
    border-bottom: 1px solid #edf0f5;
    color: #3a404d;
    font-size: 13px;
    padding: 14px;
    vertical-align: middle;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover {
    background: #fcfcfe;
  }
`;

export const AttributeName = styled.div`
  color: #2e3340;
  font-size: 13px;
  font-weight: 650;
`;

export const AttributeMeta = styled.div`
  color: #858c99;
  font-size: 11px;
  margin-top: 4px;
`;

export const AttributeValue = styled.div`
  color: #3a404d;
  font-size: 13px;
  line-height: 1.5;
  overflow-wrap: anywhere;

  @media (max-width: 700px) {
    grid-column: 1 / -1;
    grid-row: 2;
  }
`;

export const FormSection = styled.section`
  & + & {
    border-top: 1px solid #edf0f5;
    margin-top: 24px;
    padding-top: 24px;
  }
`;

export const FormSectionHeading = styled.div`
  margin-bottom: 17px;
`;

export const FormSectionTitle = styled.h2`
  color: #292e39;
  font-size: 15px;
  font-weight: 700;
  margin: 0;
`;

export const FormSectionDescription = styled.p`
  color: #7a8190;
  font-size: 12px;
  line-height: 1.5;
  margin: 5px 0 0;
`;

export const Actions = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const Button = styled.button`
  background: #3157c8;
  border: 1px solid #3157c8;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-size: 13px;
  font-weight: 650;
  padding: 9px 13px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  &[data-variant="secondary"] {
    background: #fff;
    border-color: #dfe3ec;
    color: #505767;
  }

  &[data-variant="danger"] {
    background: #fff;
    border-color: #eccfd1;
    color: #9b2c33;
  }
`;

export const LinkButton = styled.a`
  color: #3157c8;
  cursor: pointer;
  font-size: 13px;
  font-weight: 650;
  text-decoration: none;
`;

export const FormGrid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

export const Field = styled.label`
  color: #505767;
  display: grid;
  align-content: start;
  font-size: 12px;
  font-weight: 650;
  gap: 7px;

  input,
  select {
    background: #fff;
    border: 1px solid #dfe3ec;
    border-radius: 8px;
    color: #252a35;
    font: inherit;
    font-size: 14px;
    padding: 10px 11px;
  }

  input[data-warning="true"],
  select[data-warning="true"] {
    border-color: #d6a64c;
    box-shadow: 0 0 0 2px rgb(214 166 76 / 14%);
  }

  input[aria-invalid="true"],
  select[aria-invalid="true"] {
    border-color: #c6464f;
    box-shadow: 0 0 0 2px rgb(198 70 79 / 12%);
  }

  input[type="checkbox"] {
    margin-right: 7px;
    padding: 0;
  }
`;

export const FieldFeedback = styled.div`
  display: grid;
  gap: 2px;
  min-height: 34px;
`;

export const FieldMessage = styled.span<{ $tone?: "error" | "warning" }>`
  color: ${({ $tone }) => ($tone === "warning" ? "#976511" : "#b02f38")};
  font-size: 12px;
  font-weight: 450;
  line-height: 1.4;
`;

export const ErrorBox = styled.div`
  background: #fff6f6;
  border: 1px solid #eccfd1;
  border-radius: 8px;
  color: #9b2c33;
  font-size: 13px;
  margin: 12px 0;
  padding: 10px 12px;
`;

export const Notice = styled.div`
  background: #f5f7ff;
  border: 1px solid #dfe5fa;
  border-radius: 8px;
  color: #52618a;
  font-size: 13px;
  margin: 12px 0;
  padding: 10px 12px;
`;
