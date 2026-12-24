/* global Buffer */
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { limits, workersSchema } from "../src/features/import/testSchemas";
import { openPanel, startPanel } from "./panel";

let panel;
let opened;
beforeAll(async () => {
  panel = await startPanel();
});
afterAll(() => panel?.stop());
afterEach(async () => {
  const problems = opened?.problems ?? [];
  await opened?.close();
  opened = null;
  expect(problems).toEqual([]);
});
const open = async (...args) => (opened = await openPanel(panel.browser, ...args));

const TOOL = {
  id: "t1",
  serialNumber: "BSH-1",
  modelId: "m1",
  toolTypeId: "tt1",
  toolStatusId: "s1",
  price: 7400,
};
const WORKER = { id: "w1", fullName: "Марія Шевчук", roleId: "r1", isActive: true };
const PLACE = { id: "l1", name: "Головний склад", latitude: 50.4, longitude: 30.5, isActive: true };
const DETECTED = { id: "d1", toolTypeId: "tt1", modelId: "m1", serialNumber: "BSH-1", confidence: 0.92 };
const lists = {
  "GET tools": [TOOL],
  "GET tools/t1": TOOL,
  "GET users": [WORKER],
  "GET locations": [PLACE],
  "GET detected-tools": [DETECTED],
  "GET models": [{ id: "m1", title: "bosch gbh 180", toolTypeId: "tt1" }],
  "GET tool-types": [{ id: "tt1", title: "перфоратор", isSystem: true }],
  "GET tool-photos/tool/t1/cover": { status: 204 },
  "GET vehicles": [],
  "GET vehicle-maintenance": [],
};

describe("вхід", () => {
  it("неправильний пароль пояснюється, правильний відкриває «Огляд», вихід повертає на вхід", async () => {
    let attempts = 0;
    const overview = {
      "GET statistics/company": { toolsTotal: 1, onHands: 0, overdue: 0, states: { free: 1 }, perDay: [] },
      "GET statistics/workers": [],
      "GET statistics/events": [],
      "GET tool-valuations/inventory": { totalValue: 7400 },
      "GET fleet-stats": { fuelByMonth: [] },
      "GET locations": [],
    };
    const { page, state, bodies } = await open("owner", overview, { signedIn: false });
    await page.route("**/api/auth/login", (route) =>
      attempts++ === 0
        ? route.fulfill({
            status: 401,
            json: { code: "invalid_credentials", params: {}, message: "Invalid email or password." },
          })
        : route.fallback(),
    );

    await page.getByLabel(/Пошта, телефон/).fill("olena");
    await page.locator("#password").fill("Wrong-pass-1");
    await page.getByRole("button", { name: "Увійти", exact: true }).click();
    await page.getByText("Неправильний логін або пароль.").waitFor();
    await page.getByRole("button", { name: "Увійти", exact: true }).click();
    await page.getByRole("heading", { level: 1, name: "Огляд" }).waitFor();
    expect(bodies("POST auth/login")).toEqual([
      { login: "olena", password: "Wrong-pass-1", client: "admin" },
    ]);
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("e2e.e2e.e2e");

    await page.reload();
    await page.getByRole("heading", { level: 1, name: "Огляд" }).waitFor();
    await page.locator(".RaUserMenu-userButton").click();
    state.signedIn = false;
    await page.getByRole("menuitem", { name: "Вийти" }).click();
    await page.getByRole("heading", { level: 1, name: "Вхід" }).waitFor();
  });

  it("працівника в панель не пускають", async () => {
    const { page } = await open("worker", {}, { signedIn: false });

    await page.getByLabel(/Пошта, телефон/).fill("worker");
    await page.locator("#password").fill("Some-pass-1");
    await page.getByRole("button", { name: "Увійти", exact: true }).click();
    await page.getByRole("alert").waitFor();
    expect(await page.getByRole("heading", { level: 1 }).innerText()).toBe("Вхід");
  });
});

describe("видача", () => {
  const ASSIGNMENT = {
    id: "a1",
    toolId: "t1",
    userId: "w1",
    takenDetectedToolId: "d1",
    takenLocationId: "l1",
    takenAt: "2026-12-20T08:00:00Z",
    dueAt: "2027-07-15T15:00:00Z",
  };

  it("ручна видача надсилає вибране, а час — точним моментом", async () => {
    const { page, bodies } = await open(
      "admin",
      {
        ...lists,
        "GET tool-assignments": [],
        "GET tool-assignments/a1": ASSIGNMENT,
        "POST tool-assignments": { status: 201, json: ASSIGNMENT },
      },
      { path: "/tool-assignments/create" },
    );
    const choose = async (label, option) => {
      await page.getByRole("combobox", { name: label }).click();
      await page.getByRole("option", { name: option }).click();
    };

    await choose(/Інструмент/, /BSH-1/);
    await choose(/Працівник/, "Марія Шевчук");
    await choose(/Локація видачі/, "Головний склад");
    await choose(/Розпізнавання/, /92%/);
    await page.getByLabel("Повернути до").fill("2027-01-10T18:00");
    await page.getByRole("button", { name: "Зберегти" }).click();

    await page.getByText("Марія Шевчук").first().waitFor();
    expect(bodies("POST tool-assignments")).toEqual([
      {
        toolId: "t1",
        userId: "w1",
        takenLocationId: "l1",
        takenDetectedToolId: "d1",
        dueAt: "2027-01-10T16:00:00.000Z",
      },
    ]);
  });

  it("клік по рядку відкриває видачу, збереження терміну без змін його не зсуває", async () => {
    const { page, bodies } = await open(
      "owner",
      {
        ...lists,
        "GET tool-assignments": [ASSIGNMENT],
        "GET tool-assignments/a1": ASSIGNMENT,
        "PATCH tool-assignments/a1/due": ASSIGNMENT,
      },
      { path: "/tool-assignments" },
    );

    await page.getByRole("cell", { name: "Марія Шевчук" }).click();
    await page.getByRole("button", { name: "Термін повернення" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Зберегти" }).click();

    await page.getByText("Термін повернення оновлено").waitFor();
    expect(bodies("PATCH tool-assignments/a1/due")).toEqual([{ dueAt: "2027-07-15T15:00:00.000Z" }]);
  });
});

describe("збитки", () => {
  const REPORT = {
    id: "p1",
    toolId: "t1",
    severity: "partial",
    type: "damage",
    description: "Не працює удар",
    status: "new",
    occurredAt: "2026-12-20T08:00:00Z",
    reportedAt: "2026-12-20T08:00:00Z",
    reportedByUserId: "w1",
  };

  it("борг працівника виникає лише з вписаною сумою", async () => {
    const { page, bodies } = await open(
      "admin",
      {
        ...lists,
        "GET damage-reports": [REPORT],
        "GET damage-reports/p1": {
          report: REPORT,
          responsibleName: "Марія Шевчук",
          reporterName: "Марія Шевчук",
          itemPrice: 7400,
          heldHours: 5,
          chain: [],
          acknowledgedBy: [],
        },
        "GET damage-reports/p1/comparisons": [],
        "PATCH damage-reports/p1/decide": REPORT,
      },
      { path: "/damage-reports" },
    );

    await page.getByRole("button", { name: "Відкрити" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox", { name: "Хто платить" }).click();
    await page.getByRole("option", { name: "Працівник" }).click();
    const save = dialog.getByRole("button", { name: "Зберегти" });
    expect(await save.isDisabled()).toBe(true);
    await dialog.getByRole("button", { name: "Повна ціна" }).click();
    await save.click();

    await dialog.waitFor({ state: "hidden" });
    expect(bodies("PATCH damage-reports/p1/decide")).toEqual([
      { status: "new", payer: "worker", amount: 7400, repairCost: null, note: null, maintenanceId: null },
    ]);
  });
});

describe("імпорт", () => {
  const file = async (rows) => {
    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet("Дані");
    sheet.addRow(["ПІБ *", "Логін *"]);
    rows.forEach((row) => sheet.addRow(row));
    return {
      name: "workers.xlsx",
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer: Buffer.from(await book.xlsx.writeBuffer()),
    };
  };
  const answers = {
    "GET import/schemas": { ...limits, types: [workersSchema] },
    "POST import/workers/preview": {
      applied: false,
      created: 1,
      updated: 0,
      skipped: 0,
      errors: [],
      notes: [],
    },
    "POST import/workers/commit": {
      applied: true,
      created: 1,
      updated: 0,
      skipped: 0,
      errors: [],
      notes: [{ key: "ivan", secret: "Tmp-pass-1" }],
    },
  };

  it("файл перевіряється, імпортується й показує тимчасові паролі", async () => {
    const { page, bodies } = await open("owner", answers, { path: "/import" });

    await page.getByTestId("import-file").setInputFiles(await file([["Іван Петренко", "ivan"]]));
    await page.getByRole("button", { name: "Імпортувати", exact: true }).click();
    await page.getByRole("dialog").getByText("Tmp-pass-1").waitFor();

    expect(bodies("POST import/workers/commit")[0].rows).toEqual([
      { row: 2, cells: { fullName: "Іван Петренко", username: "ivan" } },
    ]);
  });

  it("клітинка з формулою на сервер не йде", async () => {
    const { page, sent } = await open("owner", answers, { path: "/import" });

    await page
      .getByTestId("import-file")
      .setInputFiles(await file([[{ formula: 'HYPERLINK("http://x")', result: "Іван" }, "ivan"]]));
    await page.getByText(/містить формулу/).waitFor();

    expect(sent.filter((request) => request.name.startsWith("POST import"))).toEqual([]);
    expect(await page.getByRole("button", { name: "Імпортувати", exact: true }).isDisabled()).toBe(true);
  });
});

describe("права", () => {
  const topLevel = (page) =>
    page
      .locator("nav")
      .first()
      .locator(":scope > a, :scope > div > [aria-haspopup]")
      .allInnerTexts()
      .then((texts) => texts.map((text) => text.trim()));

  it("адміністратор не бачить доступів розробника й презентації, навіть за прямою адресою", async () => {
    const { page, goto } = await open("admin", {}, { path: "/dictionaries" });

    await page.getByRole("menuitem", { name: "Імпорт з Excel" }).waitFor();
    expect(
      await page
        .getByRole("menuitem", { name: /Доступ розробника|Презентація|Компанія та підписка/ })
        .count(),
    ).toBe(0);
    for (const path of ["/developer-access", "/showcase", "/detection-limit"]) {
      await goto(path);
      await page.getByText("Сторінку не знайдено.").waitFor();
      await goto("/dictionaries");
      await page.getByRole("heading", { level: 1, name: "Довідники" }).waitFor();
    }
  });

  it("розробник бачить лише системний розділ і може змінити спільний довідник", async () => {
    const { page, goto } = await open(
      "appdeveloper",
      { "GET brands": [{ id: "b1", title: "bosch", isSystem: true }] },
      { path: "/brands" },
    );

    await page.getByRole("cell", { name: "Bosch" }).waitFor();
    expect(await page.getByRole("link", { name: "Редагувати" }).count()).toBe(1);
    expect((await topLevel(page)).filter(Boolean)).toEqual(["Огляд", "Система"]);
    await goto("/tools");
    await page.getByText("Сторінку не знайдено.").waitFor();
  });
});
