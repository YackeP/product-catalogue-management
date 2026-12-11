import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "../test/server";
import { renderWithProviders } from "../test/render";
import CategoryView from "./CategoryView";

const api = "http://localhost:3000";

describe("CategoryView form", () => {
  beforeEach(() => {
    server.use(
      http.get(`${api}/api/categories`, () =>
        HttpResponse.json([{ id: 1, name: "Books", children: [] }]),
      ),
    );
  });

  it("shows a required-name validation message and does not submit", async () => {
    const submitCategory = vi.fn();
    server.use(
      http.post(`${api}/api/categories`, async ({ request }) => {
        submitCategory(await request.json());
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<CategoryView categoryId="new" />);

    await user.click(screen.getByRole("button", { name: "Save category" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain(
      "Category name is required.",
    );
    expect(screen.getByLabelText(/Name/).getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(submitCategory).not.toHaveBeenCalled();
  });

  it("shows a field validation message only once after blur", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CategoryView categoryId="new" />);

    const nameInput = screen.getByLabelText("Name");
    await user.type(nameInput, " ");
    await user.tab();

    expect(screen.getByText("Category name is required.")).toBeTruthy();
  });

  it("only offers Optional and Required for new attribute definitions", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CategoryView categoryId="new" />);

    await user.click(screen.getByRole("button", { name: "Add attribute" }));

    const requirement = screen.getByRole("combobox", {
      name: "Requirement",
    });
    expect(requirement.querySelector('option[value="OPTIONAL"]')).toBeTruthy();
    expect(requirement.querySelector('option[value="REQUIRED"]')).toBeTruthy();
    expect(
      requirement.querySelector('option[value="REQUIRED_DRAFT"]'),
    ).toBeNull();
  });

  it("shows backend field errors beside the matching category field", async () => {
    const submitCategory = vi.fn();
    const serverMessage = "Category name already exists.";
    server.use(
      http.post(`${api}/api/categories`, async ({ request }) => {
        submitCategory(await request.json());
        return HttpResponse.json(
          {
            code: "VALIDATION_ERROR",
            message: "Category validation failed.",
            details: [{ field: "name", message: serverMessage }],
          },
          { status: 400 },
        );
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<CategoryView categoryId="new" />);

    await user.type(screen.getByLabelText("Name"), "Furniture");
    await user.click(screen.getByRole("button", { name: "Save category" }));

    expect(await screen.findByText(serverMessage)).toBeTruthy();
    expect(screen.getByLabelText(/Name/).getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(submitCategory).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Furniture", parentId: null }),
    );
  });
});
