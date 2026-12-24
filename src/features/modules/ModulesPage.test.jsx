import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "owner" }));
vi.mock("react-admin", () => ({
  Title: () => null,
  useNotify: () => vi.fn(),
  usePermissions: () => ({ permissions: state.role }),
  useDataProvider: () => ({ getResource: () => Promise.resolve([{ module: "work_time", enabled: false }]) }),
}));

import { ModulesPage } from "./ModulesPage";

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ModulesPage />
    </QueryClientProvider>,
  );

describe("Модулі", () => {
  it("власник компанії може вмикати", async () => {
    state.role = "owner";
    show();

    expect(await screen.findByRole("switch", { name: "Робочий час" })).toBeEnabled();
    expect(screen.queryByText("Модулі вмикає лише власник компанії.")).toBeNull();
  });

  it("адміністратор бачить лише для читання", async () => {
    state.role = "admin";
    show();

    expect(await screen.findByRole("switch", { name: "Робочий час" })).toBeDisabled();
    expect(screen.getByText("Модулі вмикає лише власник компанії.")).toBeInTheDocument();
  });
});
