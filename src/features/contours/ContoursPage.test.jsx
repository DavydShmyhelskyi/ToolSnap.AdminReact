import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const drill = "M 20 20 L 40 20";
const set = {
  contours: [
    { id: "c-drill", kind: "tool", title: "Дриль", side: "any", path: drill },
    { id: "c-car", kind: "vehicle", title: "Легковик", side: "front", path: "M 1 1 L 2 2" },
  ],
  choices: [],
  rules: [],
};
const sendJson = vi.fn(async () => ({ ok: true }));
const state = { enabled: true };
const dataProvider = {
  sendJson,
  getResource: async (path) => {
    if (path === "contours") return set;
    if (path === "modules")
      return [{ module: "camera_contours", enabled: state.enabled, experimental: true }];
    if (path === "tool-types") return [{ id: "t1", title: "перфоратор" }];
    return [{ id: "v1", title: "Легкові", usageUnit: "Km" }];
  },
};

vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => dataProvider,
  useNotify: () => vi.fn(),
  usePermissions: () => ({ permissions: "owner" }),
}));

import { ContoursPage } from "./ContoursPage";

const open = async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ContoursPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByText("Перфоратор");
  await screen.findByRole("article", { name: "Легкові" });
};

describe("Контури камери", () => {
  it("без вибору видно назву типу, «типовий: загальний» і мініатюру загальної рамки", async () => {
    await open();

    expect(screen.getByRole("combobox", { name: "Перфоратор" }).textContent).toBe("типовий: загальний");
    const preview = screen.getByRole("img", { name: "Перфоратор: типовий: загальний" });
    expect(preview.querySelector("path").getAttribute("d")).toContain("M 10 12");
  });

  it("вибір зі списку зберігається для типу інструмента й для сторони техніки", async () => {
    await open();

    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Перфоратор" }));
    fireEvent.click(await screen.findByRole("option", { name: "Дриль" }));
    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("PUT", "contours/tool-types/t1", { contourId: "c-drill" }),
    );

    const vehicle = screen.getByRole("article", { name: "Легкові" });
    fireEvent.mouseDown(within(vehicle).getByRole("combobox", { name: "Спереду" }));
    fireEvent.click(await screen.findByRole("option", { name: "Легковик" }));
    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("PUT", "contours/vehicle-categories/v1", {
        contours: { front: "c-car" },
      }),
    );
  });

  it("вимкнені контури: попередження й дорога до перемикача, вибір лишається", async () => {
    state.enabled = false;
    await open();

    expect(await screen.findByText(/Контури вимкнено: камера працює без рамки/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Налаштування модулів" })).toHaveAttribute("href", "/modules");
    expect(screen.getByRole("combobox", { name: "Перфоратор" })).toBeInTheDocument();
    state.enabled = true;
  });

  it("пошук залишає лише потрібні типи інструмента й категорії техніки", async () => {
    await open();
    const search = screen.getByRole("searchbox", { name: "Тип інструмента або категорія техніки" });

    fireEvent.change(search, { target: { value: " ПЕРФ" } });
    expect(screen.getByText("Перфоратор")).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: "Легкові" })).toBeNull();
    expect(screen.getByText("За запитом «ПЕРФ» нічого немає.")).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "легк" } });
    expect(screen.queryByRole("combobox", { name: "Перфоратор" })).toBeNull();
    expect(screen.getByRole("article", { name: "Легкові" })).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "" } });
    expect(screen.getByRole("combobox", { name: "Перфоратор" })).toBeInTheDocument();
    expect(screen.queryByText(/нічого немає/)).toBeNull();
  });

  it("у бібліотеці видно всі контури", async () => {
    await open();

    expect(screen.getByRole("heading", { name: "Бібліотека контурів: 2" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Дриль" }).querySelector("path").getAttribute("d")).toBe(drill);
  });
});
