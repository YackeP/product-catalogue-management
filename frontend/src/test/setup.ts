import type { ReactNode } from "react";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { clearQueryClients } from "./render";
import { server } from "./server";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  useNavigate: () => async () => undefined,
}));

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  clearQueryClients();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
