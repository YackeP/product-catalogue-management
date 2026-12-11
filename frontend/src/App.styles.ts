import { Role } from "@ariakit/react";
import styled from "styled-components";

export const AppShell = styled(Role.div)`
  min-height: 100vh;
`;

export const TopBar = styled(Role.header)`
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e8eaf0;
  display: flex;
  height: 68px;
  justify-content: space-between;
  padding: 0 clamp(24px, 6vw, 88px);

  @media (max-width: 640px) {
    height: 60px;
    padding: 0 20px;
  }

  nav {
    align-items: center;
    display: flex;
    gap: 18px;
  }

  nav a {
    color: #626a79;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
  }

  nav a:hover {
    color: #3157c8;
  }
`;

export const Brand = styled(Role.a)`
  align-items: center;
  color: #20232b;
  display: inline-flex;
  font-size: 15px;
  font-weight: 650;
  gap: 11px;
  text-decoration: none;
`;

export const BrandMark = styled(Role.span)`
  align-items: center;
  background: #3157c8;
  border-radius: 9px;
  color: #fff;
  display: inline-flex;
  font-size: 14px;
  height: 32px;
  justify-content: center;
  width: 32px;
`;

export const EnvironmentLabel = styled(Role.span)`
  background: #f0f3fb;
  border-radius: 999px;
  color: #465781;
  font-size: 12px;
  font-weight: 600;
  padding: 7px 12px;
`;
