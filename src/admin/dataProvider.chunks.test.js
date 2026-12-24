import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import dataProvider from "./dataProvider";
import { tokenManager } from "../utils/tokenManager";

const respond = (rows, range) => ({
  ok: true,
  status: 200,
  headers: { get: (name) => (name === "Content-Range" ? range : null) },
  json: async () => rows,
  text: async () => JSON.stringify(rows),
});

const lastUrl = () => new URL(globalThis.fetch.mock.calls.at(-1)[0]);

describe("порції списків у постачальнику даних", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn(async () => respond([{ id: "1" }], "items 50-50/51"));
  });
  afterEach(() => vi.restoreAllMocks());

  it("пошук, фільтри й сортування йдуть на сервер разом із порцією", async () => {
    const result = await dataProvider.getList("users", {
      pagination: { page: 2, perPage: 50 },
      sort: { field: "fullName", order: "ASC" },
      filter: { q: "ол", roleId: "r1" },
    });

    expect(Object.fromEntries(lastUrl().searchParams)).toEqual({
      q: "ол",
      roleId: "r1",
      _sort: "fullName",
      _order: "ASC",
      _from: "50",
      _take: "50",
    });
    expect(result.total).toBe(51);
  });

  it("історія за працівником теж іде порцією: _start/_end сервер обмежив би 500 записами", async () => {
    await dataProvider.getList("tool-assignments", {
      pagination: { page: 1, perPage: 5000 },
      sort: { field: "takenAt", order: "DESC" },
      filter: { userId: "u1", state: "issued" },
    });

    const params = Object.fromEntries(lastUrl().searchParams);
    expect([params.userId, params.state, params._start, params._take]).toEqual([
      "u1",
      "issued",
      undefined,
      "5000",
    ]);
  });

  it.each(["fuel-logs", "tool-transfers", "vehicle-assignments", "vehicle-transfers", "detected-tools"])(
    "%s: сортування рахує сервер по всьому списку",
    async (resource) => {
      await dataProvider.getList(resource, {
        pagination: { page: 1, perPage: 10 },
        sort: { field: "amount", order: "DESC" },
        filter: {},
      });

      const params = Object.fromEntries(lastUrl().searchParams);
      expect([params._sort, params._order, params._from, params._take]).toEqual([
        "amount",
        "DESC",
        "0",
        "10",
      ]);
    },
  );

  it("видачі з позначками беруться не лише з останніх 500", async () => {
    await dataProvider.getList("tool-assignments", {
      pagination: { page: 1, perPage: 50 },
      sort: { field: "takenAt", order: "DESC" },
      filter: { attention: "yes", state: "issued" },
    });

    const list = globalThis.fetch.mock.calls
      .map(([url]) => new URL(url, "http://localhost"))
      .find((url) => url.pathname.endsWith("tool-assignments"));
    expect(list.searchParams.get("_take")).toBe("5000");
  });

  it("підписи інструментів: лише потрібні записи, довгий перелік — частинами", async () => {
    const ids = Array.from({ length: 150 }, (_, i) => `t${i}`);
    globalThis.fetch = vi.fn(async (url) =>
      respond(new URL(url, "http://localhost").searchParams.getAll("ids").map((id) => ({ id }))),
    );

    const { data } = await dataProvider.getMany("tools", { ids });

    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    expect(data.map((row) => row.id)).toEqual(ids);
  });

  it("після перезавантаження сторінки запити чекають на токен, а не йдуть по 401", async () => {
    tokenManager.setUserInfo({ id: "u1", role: "owner" });
    globalThis.fetch = vi.fn(async (url) =>
      url.endsWith("/auth/refresh")
        ? { ok: true, status: 200, json: async () => ({ accessToken: "a.b.c", id: "u1" }) }
        : respond([]),
    );

    await Promise.all([dataProvider.getResource("modules"), dataProvider.getResource("subscription")]);

    const calls = globalThis.fetch.mock.calls;
    expect(calls.map(([url]) => url.split("/api/")[1])).toEqual(["auth/refresh", "modules", "subscription"]);
    expect(calls[1][1].headers.Authorization).toBe("Bearer a.b.c");
    tokenManager.clearTokens();
  });
});
