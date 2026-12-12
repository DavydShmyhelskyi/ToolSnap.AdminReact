import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-admin", () => ({
  usePermissions: () => ({ permissions: "owner" }),
  useSidebarState: () => [true],
}));
vi.mock("../../features/attention/useAttention", () => ({
  useAttention: () => ({ counts: { "/vehicle-transfers": 2 } }),
}));
vi.mock("../../features/modules/useModules", () => ({
  MODULES: {},
  useModules: () => ({ isEnabled: () => false }),
}));

import { CustomMenu } from "./Menu";

const openGroup = async () => {
  render(
    <MemoryRouter>
      <CustomMenu />
    </MemoryRouter>
  );
  const group = screen.getByRole("button", { name: /Техніка/ });
  group.focus();
  fireEvent.click(group);
  await screen.findByRole("menuitem", { name: "Автопарк" });
  return group;
};

describe("Меню", () => {
  beforeEach(() => window.localStorage.clear());

  it("Escape закриває групу й повертає фокус на неї", async () => {
    const group = await openGroup();

    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Автопарк" }), { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Автопарк" })).toBeNull());
    expect(document.activeElement).toBe(group);
    expect(group.getAttribute("aria-expanded")).toBe("false");
  });

  // Раніше тут було спливне меню, яке Tab закривав; тепер група розкрита на місці й Tab веде далі по пунктах.
  it("кілька груп лишаються відкритими, і це запам'ятовується", async () => {
    await openGroup();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Автопарк" }), { key: "Tab" });
    fireEvent.click(screen.getByRole("button", { name: /Інструмент/ }));

    expect(screen.getByRole("menuitem", { name: "Автопарк" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Каталог" })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("toolsnap.menu")).sort()).toEqual(["fleet", "tools"]);
  });

  it("пункт показує лічильник «потребує уваги», а вимкнений модуль не має вкладки", async () => {
    await openGroup();

    expect(screen.getByLabelText("Потребує уваги: 2")).toBeTruthy();
    expect(screen.queryByText("Оренда")).toBeNull();
  });
});
