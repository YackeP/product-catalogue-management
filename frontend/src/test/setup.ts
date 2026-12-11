import type { ReactNode } from "react";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { clearQueryClients } from "./render";
import { server } from "./server";

vi.mock("@tanstack/react-router", async () => {
  const { navigateMock } = await import("./navigationMock");
  return {
    Link: ({ children }: { children: ReactNode }) => children,
    useNavigate: () => navigateMock,
  };
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  clearQueryClients();
  server.resetHandlers();
  vi.clearAllMocks();
});

afterAll(() => {
  server.close();
});
