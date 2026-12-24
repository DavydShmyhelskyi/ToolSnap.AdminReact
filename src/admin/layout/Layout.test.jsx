import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { AdminContext, Title } from "react-admin";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { CustomAppBar } from "./Layout";
import { ThemeSettingsProvider } from "../../theme/ThemeSettings";
import { buildTheme } from "../../theme/theme";
import { ukrainianMessages } from "../../i18n/ukrainianMessages";
import { LANGUAGES } from "../../i18n";
import { inBrowser, noBrowser, snapshot } from "../../test/browser";

const authProvider = {
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  getPermissions: () => Promise.resolve("owner"),
  getIdentity: () => Promise.resolve({ id: 1, fullName: "Олександра Григоренко-Великодна" }),
};
const i18nProvider = polyglotI18nProvider(
  () => ukrainianMessages,
  "uk",
  LANGUAGES.map(({ code, name }) => ({ locale: code, name })),
);
const dataProvider = new Proxy({}, { get: () => () => Promise.resolve({ data: [], total: 0 }) });

const renderHeader = async () => {
  render(
    <ThemeSettingsProvider>
      <AdminContext
        authProvider={authProvider}
        i18nProvider={i18nProvider}
        dataProvider={dataProvider}
        theme={buildTheme()}
      >
        <CustomAppBar />
        <Title title="Матеріальна відповідальність і компенсації працівників" />
      </AdminContext>
    </ThemeSettingsProvider>,
  );
  return waitFor(() => {
    const button = document.querySelector(".RaUserMenu-userButton");
    expect(button?.textContent).toContain("Григоренко");
    return button;
  });
};

describe("Шапка", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("без мережі")));
    // jsdom не має matchMedia: react-admin без нього малює кнопку користувача як на телефоні.
    vi.stubGlobal("matchMedia", (query) => ({
      matches:
        Number(/min-width:\s*([\d.]+)/.exec(query)?.[1] ?? 0) <= 1280 &&
        Number(/max-width:\s*([\d.]+)/.exec(query)?.[1] ?? Infinity) >= 1280,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
  });

  it("меню користувача має «Змінити користувача» і «Вийти»", async () => {
    fireEvent.click(await renderHeader());

    expect(await screen.findByRole("menuitem", { name: "Змінити користувача" })).toBeInTheDocument();
    expect(await screen.findByRole("menuitem", { name: "Вийти" })).toBeInTheDocument();
  });

  it.skipIf(noBrowser)(
    "кнопки праворуч не виштовхуються за край на 700, 1280 і 1920",
    async () => {
      await renderHeader();
      await screen.findByText("Матеріальна відповідальність і компенсації працівників");

      const widths = await inBrowser(
        snapshot(),
        (win) => {
          const box = (element) => {
            const { left, right, width } = element.getBoundingClientRect();
            return { left, right, width };
          };
          const header = win.document.querySelector("header");
          return {
            window: win.innerWidth,
            profile: box(header.querySelector('[aria-label="Мій профіль"]')),
            user: box(header.querySelector(".RaUserMenu-userButton")),
            buttons: [...header.querySelectorAll("button")].map(box).filter((b) => b.width > 0),
          };
        },
        { widths: [700, 1280, 1920] },
      );

      for (const width of [700, 1280, 1920]) {
        const { window: inner, profile, user, buttons } = widths[width];
        expect(inner).toBe(width);
        for (const button of [profile, user, ...buttons]) {
          expect(button.width).toBeGreaterThan(20);
          expect(button.left).toBeGreaterThanOrEqual(0);
          expect(button.right).toBeLessThanOrEqual(width);
        }
      }
    },
    60_000,
  );
});
