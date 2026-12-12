import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-admin", () => ({
  usePermissions: () => ({ permissions: "owner" }),
  useSidebarState: () => [true],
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
  const group = screen.getByRole("button", { name: "Техніка" });
  group.focus();
  fireEvent.click(group);
  await screen.findByRole("menuitem", { name: "Автопарк" });
  return group;
};

describe("Підменю з клавіатури", () => {
  it.each(["Escape", "Tab"])("%s закриває підменю й повертає фокус на модуль", async (key) => {
    const group = await openGroup();

    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Автопарк" }), { key });

    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Автопарк" })).toBeNull());
    expect(document.activeElement).toBe(group);
    expect(group.getAttribute("aria-expanded")).toBe("false");
  });
});
