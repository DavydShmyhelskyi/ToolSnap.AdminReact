/* global process */
// Зібрана панель (dist) у справжньому Chrome. Сервера немає: відповіді на запити готує тест, тож перевірка
// однакова на будь-якому комп'ютері й у CI. Запит, на який відповіді не приготовлено, — помилка тесту.
import { chromium } from "playwright-core";
import { preview } from "vite";
import { contractErrors } from "../src/test/apiContract.js";

export const PORT = 5219;
const BASE = `http://127.0.0.1:${PORT}`;

// Куди б не дивилася конфігурація, до справжнього сервера ці перевірки не дістаються.
process.env.API_PROXY_TARGET = "http://127.0.0.1:9";

export const startPanel = async () => {
  const server = await preview({ preview: { host: "127.0.0.1", port: PORT, strictPort: true } });
  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
  );
  return {
    browser,
    stop: async () => {
      await browser.close();
      await server.close();
    },
  };
};

const PEOPLE = {
  owner: { id: "u-owner", fullName: "Олена Ковальчук", role: "owner" },
  admin: { id: "u-admin", fullName: "Тарас Бойко", role: "admin" },
  appdeveloper: { id: "u-dev", fullName: "Розробник", role: "appdeveloper" },
  worker: { id: "u-worker", fullName: "Андрій Мельник", role: "worker" },
};

// Те, що панель питає на кожній сторінці.
const common = (person) => ({
  "GET translations/uk": { version: "1", entries: {} },
  "GET auth/admin-login/methods": { password: true },
  "GET auth/profile": { userId: person.id, fullName: person.fullName, role: person.role },
  "GET auth/profile/photo": { status: 404 },
  "GET auth/preferences": { languageCode: "uk", companyLanguageCode: "uk", theme: "light" },
  "PUT auth/preferences": { status: 204 },
  "POST auth/revoke": { status: 204 },
  "GET subscription": { state: "active", activeUntil: "2099-01-01T00:00:00Z" },
  "GET modules": [],
  "GET tool-valuations/liabilities/attention": [],
  "GET sync/problems": [],
  "GET attention-flags": [],
  "GET fuel-logs/pending": [],
  "GET overdue-report": [],
  "GET damage-reports": [],
  "GET photo-checks": [],
  "GET developer/requests": [],
});

/**
 * Відкрита панель. answers: { "GET tools": [...], "POST tool-assignments": (body) => ({ status, json }) } —
 * адреса без параметрів. signedIn: false — починаємо зі входу.
 */
export const openPanel = async (browser, role, answers = {}, { signedIn = true, path = "/" } = {}) => {
  const person = PEOPLE[role];
  const context = await browser.newContext({
    locale: "uk-UA",
    timezoneId: "Europe/Kyiv",
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  });
  const session = { ...person, email: null, isActive: true, accessToken: "e2e.e2e.e2e" };
  const state = { signedIn };
  const sent = [];
  const problems = [];
  const all = {
    ...common(person),
    "POST auth/refresh": () => (state.signedIn ? session : { status: 401 }),
    "POST auth/login": () => {
      state.signedIn = true;
      return session;
    },
    ...answers,
  };

  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== BASE) return /^(blob|data):/.test(request.url()) ? route.continue() : route.abort();
    if (!url.pathname.startsWith("/api/")) return route.continue();

    const name = `${request.method()} ${url.pathname.slice("/api/".length)}`;
    const body = request.headers()["content-type"]?.includes("json") ? request.postDataJSON() : null;
    if (request.method() !== "GET") sent.push({ name, body });
    if (!(name in all)) {
      problems.push(`немає відповіді на ${name}`);
      return route.fulfill({ status: 500, body: "" });
    }
    const answer = typeof all[name] === "function" ? all[name](body, url.searchParams) : all[name];
    const plain = answer && !Array.isArray(answer) && typeof answer.status === "number";
    // Підробка не має розходитися зі справжнім API: інакше сценарій зелений, а панель зламана.
    if (!plain || answer.status < 300)
      problems.push(
        ...contractErrors(request.method(), url.pathname.slice("/api".length), plain ? answer.json : answer),
      );
    if (plain)
      return route.fulfill({
        status: answer.status,
        ...(answer.json ? { json: answer.json } : { body: "" }),
      });
    return route.fulfill({
      json: answer,
      headers: Array.isArray(answer) ? { "Content-Range": `items 0-${answer.length}/${answer.length}` } : {},
    });
  });

  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  page.on("pageerror", (error) => problems.push(String(error)));
  if (signedIn)
    await context.addInitScript((info) => {
      if (!sessionStorage.getItem("e2e")) localStorage.setItem("user_info", JSON.stringify(info));
      sessionStorage.setItem("e2e", "1");
    }, person);
  await page.goto(`${BASE}/#${path}`);
  return {
    page,
    sent,
    problems,
    state,
    goto: (next) => page.goto(`${BASE}/#${next}`),
    /** Тіла надісланих запитів цієї дії. */
    bodies: (name) => sent.filter((request) => request.name === name).map((request) => request.body),
    close: () => context.close(),
  };
};
