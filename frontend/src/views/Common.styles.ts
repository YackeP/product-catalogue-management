import styled from "styled-components";

export const Page = styled.main`
  margin: 0 auto;
  max-width: 1440px;
  padding: 52px clamp(24px, 6vw, 88px) 72px;

  @media (max-width: 640px) {
    padding: 36px 16px 48px;
  }
`;

export const Header = styled.header`
  align-items: flex-end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 28px;
`;

export const Title = styled.h1`
  color: #20232b;
  font-size: 32px;
  letter-spacing: -0.035em;
  margin: 0;
`;

export const Subtitle = styled.p`
  color: #707789;
  font-size: 14px;
  margin: 8px 0 0;
`;

export const Card = styled.section`
  background: #fff;
  border: 1px solid #e5e8ef;
  border-radius: 12px;
  box-shadow: 0 8px 26px rgb(26 36 65 / 4%);
  padding: 22px;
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

  input[type="checkbox"] {
    margin-right: 7px;
    padding: 0;
  }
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
