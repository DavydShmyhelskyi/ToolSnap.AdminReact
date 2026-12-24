import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "owner", enabled: false }));
vi.mock("react-admin", () => ({
  Title: ({ title }) => <h1>{title}</h1>,
  usePermissions: () => ({ permissions: state.role }),
  useDataProvider: () => ({
    getResource: () => Promise.resolve([{ module: "work_time", enabled: state.enabled }]),
  }),
}));

import { ModuleGate } from "./ModuleGate";

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ModuleGate module="work_time">
          <p>табель</p>
        </ModuleGate>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Сторінка вимкненого модуля", () => {
  it.each(["owner", "admin"])("пояснює, що модуль вимкнено, і веде до налаштувань (%s)", async (role) => {
    Object.assign(state, { role, enabled: false });
    show();

    expect(await screen.findByRole("heading", { name: "Модуль вимкнено" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Налаштування модулів" })).toHaveAttribute("href", "/modules");
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.queryByText("табель")).toBeNull();
    expect(Boolean(screen.queryByText(/вмикає лише власник компанії/))).toBe(role === "admin");
  });

  it("увімкнений модуль показує свою сторінку", async () => {
    Object.assign(state, { role: "owner", enabled: true });
    show();

    expect(await screen.findByText("табель")).toBeInTheDocument();
  });
});
