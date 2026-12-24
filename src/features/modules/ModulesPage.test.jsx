import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "owner" }));
vi.mock("react-admin", () => ({
  Title: () => null,
  useNotify: () => vi.fn(),
  usePermissions: () => ({ permissions: state.role }),
  useDataProvider: () => ({
    getResource: () =>
      Promise.resolve([
        { module: "work_time", enabled: false, experimental: false },
        { module: "camera_contours", enabled: false, experimental: true },
        { module: "tool_qr", enabled: false, experimental: true },
      ]),
  }),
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

  it("експериментальні функції стоять окремо й типово вимкнені", async () => {
    state.role = "owner";
    show();

    const section = (await screen.findByRole("heading", { name: "Експериментальні функції" })).closest(
      "section",
    );
    const switches = within(section).getAllByRole("switch");
    expect(switches.map((item) => item.getAttribute("aria-label"))).toEqual(["Контури камери", "QR-наліпки"]);
    for (const item of switches) expect(item).not.toBeChecked();
  });

  it("адміністратор бачить лише для читання", async () => {
    state.role = "admin";
    show();

    expect(await screen.findByRole("switch", { name: "Робочий час" })).toBeDisabled();
    expect(screen.getByText("Модулі вмикає лише власник компанії.")).toBeInTheDocument();
  });
});
