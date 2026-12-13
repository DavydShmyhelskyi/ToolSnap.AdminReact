import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import dataProvider from "./dataProvider";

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
      q: "ол", roleId: "r1", _sort: "fullName", _order: "ASC", _from: "50", _take: "50",
    });
    expect(result.total).toBe(51);
  });

  it("історія видач за працівником лишається на серверному фільтрі з _start/_end", async () => {
    await dataProvider.getList("tool-assignments", {
      pagination: { page: 1, perPage: 50 },
      sort: { field: "takenAt", order: "DESC" },
      filter: { userId: "u1" },
    });

    const params = Object.fromEntries(lastUrl().searchParams);
    expect([params.userId, params._start, params._end, params._take]).toEqual(["u1", "0", "50", undefined]);
  });
});
