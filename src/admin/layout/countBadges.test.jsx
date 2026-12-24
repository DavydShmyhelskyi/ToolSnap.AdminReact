import { render, screen, waitFor } from "@testing-library/react";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { AdminContext, useSidebarState } from "react-admin";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { ukrainianMessages } from "../../i18n/ukrainianMessages";
import { ThemeSettingsProvider } from "../../theme/ThemeSettings";
import { buildTheme } from "../../theme/theme";
import { inBrowser, noBrowser, snapshot } from "../../test/browser";
import { CustomAppBar } from "./Layout";
import { CustomMenu } from "./Menu";
import { MenuSidebar } from "./MenuSidebar";

const state = vi.hoisted(() => ({ total: 1 }));
vi.mock("../../features/attention/useAttention", () => ({
  useAttention: () => ({
    allowed: true,
    items: [],
    total: state.total,
    counts: { "/vehicle-transfers": state.total, "/damage-reports": state.total },
  }),
}));

vi.mock("../../features/modules/useModules", async (original) => ({
  ...(await original()),
  useModules: () => ({ isEnabled: () => true, modules: [] }),
}));

const authProvider = {
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  getPermissions: () => Promise.resolve("owner"),
  getIdentity: () => Promise.resolve({ id: 1, fullName: "Олена" }),
};
const i18nProvider = polyglotI18nProvider(() => ukrainianMessages, "uk");
const dataProvider = new Proxy({}, { get: () => () => Promise.resolve({ data: [], total: 0 }) });

const Panel = ({ open }) => {
  const [, setOpen] = useSidebarState();
  useEffect(() => setOpen(open), [open, setOpen]);
  return (
    <>
      <CustomAppBar />
      <div style={{ paddingTop: 48 }}>
        <MenuSidebar>
          <CustomMenu />
        </MenuSidebar>
      </div>
    </>
  );
};

// Кружечок обрізано, якщо він виходить за будь-якого предка, що ховає зайве, або текст не вміщається в нього.
const clipped = (win) =>
  [...win.document.querySelectorAll('.MuiBadge-badge:not(.MuiBadge-invisible), nav [role="img"]')]
    .filter((badge) => badge.textContent)
    .map((badge) => {
      const box = badge.getBoundingClientRect();
      const problems = [];
      if (badge.scrollWidth > badge.clientWidth + 1) problems.push("текст ширший за кружечок");
      for (let node = badge.parentElement; node; node = node.parentElement) {
        const { overflowX, overflowY } = win.getComputedStyle(node);
        const edge = node.getBoundingClientRect();
        if (overflowX !== "visible" && (box.right > edge.right + 0.5 || box.left < edge.left - 0.5))
          problems.push(`збоку: ${node.className}`);
        // Прокручуване по вертикалі меню — не обрізане.
        if (/hidden|clip/.test(overflowY) && (box.top < edge.top - 0.5 || box.bottom > edge.bottom + 0.5))
          problems.push(`згори чи знизу: ${node.className}`);
      }
      return { text: badge.textContent, width: box.width, problems };
    });

describe.skipIf(noBrowser)("Лічильники видно повністю", () => {
  for (const open of [false, true])
    it.each([1, 9, 120])(
      `${open ? "розгорнуте" : "згорнуте"} меню й дзвіночок, кількість %i`,
      async (count) => {
        state.total = count;
        render(
          <ThemeSettingsProvider>
            <AdminContext
              authProvider={authProvider}
              i18nProvider={i18nProvider}
              dataProvider={dataProvider}
              theme={buildTheme()}
            >
              <Panel open={open} />
            </AdminContext>
          </ThemeSettingsProvider>,
        );
        await screen.findByLabelText(/^Сповіщення: /);
        await waitFor(() => expect(document.querySelectorAll('nav [role="img"]').length).toBeGreaterThan(1));

        const { 1280: badges } = await inBrowser(snapshot(), clipped);

        expect(badges.length).toBeGreaterThanOrEqual(3);
        for (const badge of badges) {
          expect(badge.text).toBe(count > 99 ? "99+" : String(count));
          expect(badge.width).toBeGreaterThanOrEqual(18);
          expect(badge.problems).toEqual([]);
        }
      },
      60_000,
    );
});
