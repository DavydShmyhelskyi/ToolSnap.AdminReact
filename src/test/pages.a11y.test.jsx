// Доступність цілих сторінок (axe) у справжньому Chrome: тут рахуються контраст, заголовки
// й назви елементів так, як їх бачить користувач. Обидва режими теми; будь-яке порушення —
// невдача тесту. «region» вимкнено: сторінка тут без повного каркаса панелі.
import { CssBaseline } from "@mui/material";
import { render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { AdminContext, ResourceContextProvider } from "react-admin";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import dataProvider from "../admin/dataProvider";
import { CustomMenu } from "../admin/layout/Menu";
import { MenuSidebar } from "../admin/layout/MenuSidebar";
import { ContoursPage } from "../features/contours/ContoursPage";
import { DamageReportsPage } from "../features/damage/DamageReportsPage";
import { PhotoChecksPage } from "../features/photoChecks/PhotoChecksPage";
import { RequestsPage } from "../features/developer/RequestsPage";
import { ModulesPage } from "../features/modules/ModulesPage";
import { OverdueReportList } from "../features/overdueReport/OverdueReportList";
import { CompanyPage } from "../features/settings/CompanyPage";
import { EditPolicyPage } from "../features/settings/EditPolicyPage";
import { ToolValuationList } from "../features/toolValuations/ToolValuationList";
import { ukrainianMessages } from "../i18n/ukrainianMessages";
import { ProfilePage } from "../pages/profile/ProfilePage";
import SignIn from "../pages/sign-in/SignIn";
import { buildTheme } from "../theme/theme";
import { ThemeSettingsProvider } from "../theme/ThemeSettings";
import { contractErrors } from "./apiContract";
import { inBrowser, noBrowser, snapshot } from "./browser";

vi.mock("../features/attention/useAttention", () => ({
  useAttention: () => ({
    allowed: true,
    items: [],
    total: 134,
    counts: { "/vehicle-transfers": 2, "/fuel-logs": 120, "/tool-valuations": 3, "/damage-reports": 9 },
  }),
}));

const day = "2026-12-01T10:00:00Z";
const SERVER = {
  "auth/admin-login/methods": { password: true },
  "auth/profile": { userId: "u1", fullName: "Олена Ковальчук", email: "owner@example.test", role: "owner" },
  "users/u1/email-change": { pendingEmail: "new@example.test", expiresAt: day },
  "developer-requests": [
    {
      id: "r1",
      type: "urgent",
      status: "new",
      text: "Не відкривається камера",
      authorName: "Олена Ковальчук",
      createdAt: day,
      hasFile: true,
    },
  ],
  languages: [{ code: "uk", name: "Українська" }],
  modules: [
    { module: "work_time", enabled: true },
    { module: "tool_rental", enabled: false },
  ],
  subscription: { state: "active" },
  "edit-policy": { closeWorkingDay: 3, closeHour: 12, maxDays: 31 },
  contours: {
    contours: [{ id: "c1", kind: "tool", title: "Дриль", side: "any", path: "M 20 20 L 40 20" }],
    choices: [],
    rules: [],
  },
  "tool-types": [{ id: "tt1", title: "перфоратор" }],
  "vehicle-categories": [{ id: "vc1", title: "бус", usageUnit: "Kilometers" }],
  users: [{ id: "u1", fullName: "Андрій Мельник" }],
  tools: [{ id: "t1", serialNumber: "SN-1" }],
  vehicles: [{ id: "v1", plateNumber: "AA 1111 AA" }],
  "tool-valuations/liabilities": [
    { id: "l1", toolId: "t1", userId: "u1", status: "Damaged", priceAtAssignment: 1000, createdAt: day },
    { id: "l2", toolId: "t1", userId: "u1", status: "Open", priceAtAssignment: 1000, createdAt: day },
    { id: "l3", toolId: "t1", userId: "u1", status: "Lost", priceAtAssignment: 1000, createdAt: day },
  ],
  "photo-checks": [
    { id: "pc1", action: "return", toolTitle: "Дриль Bosch", serialNumber: "SN-1", mismatch: true },
    { id: "pc2", action: "take", toolTitle: "Дриль Bosch", serialNumber: "SN-2", damaged: true },
    { id: "pc3", action: "take", toolTitle: "Дриль Bosch", status: "waiting", waitReason: "limit" },
    { id: "pc4", action: "take", toolTitle: "Дриль Bosch", status: "clean", userName: "Андрій Мельник" },
  ].map((c) => ({ createdAt: day, toolId: "t1", userId: "u1", findings: [], ...c })),
  "overdue-report": [{ userId: "u1", overdueCount: 2, assignments: [], totalValueAtRisk: 100 }],
  "damage-reports": [
    { id: "d1", toolId: "t1", severity: "Critical", status: "New", description: "тріщина", occurredAt: day },
    {
      id: "d2",
      vehicleId: "v1",
      severity: "Minor",
      status: "Closed",
      description: "подряпина",
      occurredAt: day,
    },
  ],
};

const fakeFetch = (url) => {
  const path = String(url)
    .split("?")[0]
    .replace(/^.*\/api\//, "");
  const body = SERVER[path];
  if (body !== undefined) expect(contractErrors("GET", `/${path}`, body)).toEqual([]);
  return Promise.resolve(
    new Response(JSON.stringify(body ?? []), { status: body === undefined ? 404 : 200 }),
  );
};

const authProvider = {
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  getPermissions: () => Promise.resolve("owner"),
  getIdentity: () => Promise.resolve({ id: "u1", fullName: "Олена Ковальчук" }),
};

const violations = async () => {
  const { 1280: result } = await inBrowser(
    snapshot(),
    async (win) =>
      (await win.axe.run(win.document, { rules: { region: { enabled: false } } })).violations.map(
        (v) =>
          `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 80) + (n.any[0]?.data?.contrastRatio ? ` ${n.any[0].data.contrastRatio}` : "")).join(" | ")}`,
      ),
    { script: axe.source },
  );
  return result;
};

const PAGES = [
  ["вхід", () => <SignIn />, () => screen.findByRole("button", { name: "Увійти" }), { own: true }],
  ["мій профіль", () => <ProfilePage />, () => screen.findByText(/new@example.test/)],
  ["контури камери", () => <ContoursPage />, () => screen.findByText("Перфоратор")],
  ["компанія", () => <CompanyPage />, () => screen.findByRole("heading", { level: 1 })],
  ["перевірки фото", () => <PhotoChecksPage />, () => screen.findByText("Інший інструмент")],
  ["модулі", () => <ModulesPage />, () => screen.findByText("Робочий час")],
  ["запити розробнику", () => <RequestsPage />, () => screen.findByText("Не відкривається камера")],
  ["термін редагування", () => <EditPolicyPage />, () => screen.findAllByRole("spinbutton")],
  [
    "меню з бейджами",
    () => (
      <MenuSidebar>
        <CustomMenu />
      </MenuSidebar>
    ),
    () => screen.findAllByLabelText(/Потребує уваги/),
    { title: "Меню" },
  ],
  [
    "«Збитки»: борги працівників",
    () => <ToolValuationList />,
    () => screen.findAllByText("SN-1"),
    { resource: "tool-valuations" },
  ],
  [
    "«Збитки»: прострочення",
    () => <OverdueReportList />,
    () => screen.findByText("Андрій Мельник"),
    { resource: "overdue-report" },
  ],
  ["«Збитки»: пошкодження", () => <DamageReportsPage />, () => screen.findByText("тріщина")],
];

describe.skipIf(noBrowser)("Доступність сторінок (axe у Chrome)", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", fakeFetch);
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
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("toolsnap.menu", JSON.stringify(["fleet", "damage"]));
    // Те саме, що дає index.html.
    document.title = "ToolSnap";
    document.documentElement.lang = "uk";
  });

  describe.each(["light", "dark"])("режим %s", (mode) => {
    it.each(PAGES)(
      "%s",
      async (_name, page, ready, options = {}) => {
        window.localStorage.setItem("toolsnap.theme", JSON.stringify({ mode, accent: "indigo" }));
        render(
          <ThemeSettingsProvider>
            <AdminContext
              authProvider={authProvider}
              dataProvider={dataProvider}
              i18nProvider={polyglotI18nProvider(() => ukrainianMessages, "uk")}
              theme={buildTheme({ mode })}
            >
              <CssBaseline />
              {!options.own && (
                <header>
                  <h1 id="react-admin-title">{options.title}</h1>
                </header>
              )}
              <ResourceContextProvider value={options.resource}>
                {options.own ? page() : <main>{page()}</main>}
              </ResourceContextProvider>
            </AdminContext>
          </ThemeSettingsProvider>,
        );
        await ready();
        await waitFor(() => expect(screen.queryAllByRole("progressbar")).toHaveLength(0));

        expect(await violations()).toEqual([]);
      },
      60_000,
    );
  });
});
