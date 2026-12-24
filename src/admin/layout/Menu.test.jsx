import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { Link, MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ open: true, counts: { "/vehicle-transfers": 2 } }));
vi.mock("react-admin", () => ({
  usePermissions: () => ({ permissions: "owner" }),
  useSidebarState: () => [state.open],
  Sidebar: ({ children }) => <div>{children}</div>,
}));
vi.mock("../../features/attention/useAttention", () => ({
  useAttention: () => ({ counts: state.counts }),
}));
vi.mock("../../features/modules/useModules", () => ({
  MODULES: {},
  useModules: () => ({ isEnabled: () => false }),
}));

import { CustomMenu } from "./Menu";
import { ResizeHandle } from "./MenuSidebar";
import { MENU_DEFAULT, MENU_MAX, MENU_MIN, clampWidth, readWidth, saveWidth } from "./menuWidth";

const openGroup = async () => {
  render(
    <MemoryRouter initialEntries={["/profile"]}>
      <CustomMenu />
    </MemoryRouter>,
  );
  const group = screen.getByRole("button", { name: /Техніка/ });
  group.focus();
  fireEvent.click(group);
  await screen.findByRole("menuitem", { name: "Автопарк" });
  return group;
};

describe("Меню", () => {
  beforeEach(() => {
    window.localStorage.clear();
    state.open = true;
    state.counts = { "/vehicle-transfers": 2 };
  });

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

    // Лічильник і в групи, і в підпункту, поки група розгорнута.
    expect(screen.getAllByLabelText("Потребує уваги: 2")).toHaveLength(2);
    expect(screen.queryByText("Оренда")).toBeNull();
  });

  it("група показує суму підпунктів, а великі числа — «99+»", async () => {
    state.counts = { "/vehicle-transfers": 70, "/fuel-logs": 50 };
    const group = await openGroup();

    expect(within(group).getByLabelText("Потребує уваги: 120").textContent).toBe("99+");
    expect(
      within(screen.getByRole("menuitem", { name: /Заправки/ })).getByLabelText("Потребує уваги: 50")
        .textContent,
    ).toBe("50");
  });

  it("прокручування до пункту не ламає сторінку, коли браузер повертає з нього Promise", () => {
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn(() => Promise.resolve());
    const page = (path) => (
      <MemoryRouter key={path} initialEntries={[path]}>
        <CustomMenu />
      </MemoryRouter>
    );
    const { rerender } = render(page("/brands"));

    expect(() => rerender(page("/tools"))).not.toThrow();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    Element.prototype.scrollIntoView = original;
  });

  it("гілка відкритої сторінки розгорнута, пункт підсвічено; перехід посиланням розгортає іншу", async () => {
    render(
      <MemoryRouter initialEntries={["/tool-types/create"]}>
        <CustomMenu />
        <Link to="/vehicles/1/show">на картку техніки</Link>
      </MemoryRouter>,
    );

    expect(screen.getByRole("menuitem", { name: "Категорії інструменту" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(screen.getByText("на картку техніки"));
    expect(await screen.findByRole("menuitem", { name: "Автопарк" })).toHaveAttribute("aria-current", "page");
    // Попередня гілка лишається відкритою: закриває її людина.
    expect(screen.getByRole("menuitem", { name: "Категорії інструменту" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("згорнуту вручну гілку відкритої сторінки підсвічено замість пункту", async () => {
    render(
      <MemoryRouter initialEntries={["/brands"]}>
        <CustomMenu />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Згорнути: Довідники" }));
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Бренди інструменту" })).toBeNull());
    expect(screen.getByRole("menuitem", { name: "Довідники" }).className).toContain("Mui-selected");
  });

  it("у згорнутому меню лічильник лишається на іконці групи", () => {
    state.open = false;
    render(
      <MemoryRouter>
        <CustomMenu />
      </MemoryRouter>,
    );

    const group = screen.getByRole("button", { name: "Техніка" });
    expect(within(group).getByLabelText("Потребує уваги: 2").className).toContain("MuiBadge-badge");
  });
});

describe("Ширина меню", () => {
  beforeEach(() => window.localStorage.clear());

  const Harness = () => {
    const [width, setWidth] = useState(MENU_DEFAULT);
    return <ResizeHandle width={width} onChange={(value) => setWidth(clampWidth(value))} />;
  };

  it("тягнеться в межах, стрілки змінюють крок, подвійний клік повертає типову", () => {
    render(<Harness />);
    const handle = screen.getByRole("separator");
    const now = () => Number(handle.getAttribute("aria-valuenow"));

    fireEvent.pointerDown(handle, { pointerId: 1 });
    fireEvent(handle, new MouseEvent("pointermove", { bubbles: true, clientX: 900 }));
    expect(now()).toBe(MENU_MAX);
    fireEvent(handle, new MouseEvent("pointermove", { bubbles: true, clientX: 10 }));
    expect(now()).toBe(MENU_MIN);
    fireEvent.pointerUp(handle, { pointerId: 1 });
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(now()).toBe(MENU_MIN + 16);
    fireEvent.doubleClick(handle);
    expect(now()).toBe(MENU_DEFAULT);
  });

  it("запам'ятовується окремо для кожного користувача", () => {
    saveWidth("a", 300);
    saveWidth("b", 1000);

    expect(readWidth("a")).toBe(300);
    expect(readWidth("b")).toBe(MENU_MAX);
    expect(readWidth("c")).toBe(MENU_DEFAULT);
    saveWidth("a", MENU_DEFAULT);
    expect(window.localStorage.length).toBe(1);
  });
});
