import { afterEach, describe, expect, it, vi } from "vitest";
import dataProvider from "./dataProvider";
import { toServer } from "./toServer";

const answer = (body, status = 200) => new Response(JSON.stringify(body), { status });
const calls = () =>
  globalThis.fetch.mock.calls.map(([url, options]) => [
    options.method,
    url.split("/api/")[1],
    JSON.parse(options.body),
  ]);

describe("що форми надсилають серверу", () => {
  afterEach(() => vi.restoreAllMocks());

  it("вид робіт і одиниця — номером, порожня вартість — нулем", () => {
    expect(toServer("vehicle-maintenance", { kind: "Repair", cost: null, note: null })).toEqual({
      kind: 1,
      cost: 0,
      note: null,
    });
    expect(toServer("vehicle-categories", { title: "бус", usageUnit: "EngineHours" })).toEqual({
      title: "бус",
      usageUnit: 2,
    });
    expect(toServer("vehicles", { plateNumber: "AA1" })).toEqual({ plateNumber: "AA1", price: 0 });
    expect(toServer("tools", { price: 15 })).toEqual({ price: 15 });
  });

  it("час із поля форми — точним моментом, дата без часу й готовий момент — без змін", () => {
    const sent = toServer("tool-assignments", {
      dueAt: "2027-01-10T18:00",
      day: "2027-01-10",
      at: "2027-01-10T16:00:00Z",
    });

    expect(sent.dueAt).toBe(new Date(2027, 0, 10, 18, 0).toISOString());
    expect([sent.day, sent.at]).toEqual(["2027-01-10", "2027-01-10T16:00:00Z"]);
  });

  it("статус техніки: після збереження окрема дія, і лише коли він змінився", async () => {
    globalThis.fetch = vi.fn(async (url, options) =>
      answer({ id: "v1", vehicleStatusId: options.method === "PATCH" ? "s2" : "s1" }),
    );

    const { data } = await dataProvider.update("vehicles", {
      id: "v1",
      data: { plateNumber: "AA1", vehicleStatusId: "s2" },
    });
    expect(calls().map(([method, path]) => `${method} ${path}`)).toEqual([
      "PUT vehicles/v1",
      "PATCH vehicles/v1/change-status",
    ]);
    expect(calls()[1][2]).toEqual({ vehicleStatusId: "s2" });
    expect(data.vehicleStatusId).toBe("s2");

    globalThis.fetch.mockClear();
    await dataProvider.update("vehicles", { id: "v1", data: { vehicleStatusId: "s1" } });
    expect(calls()).toHaveLength(1);
  });

  it("обрив зв'язку — відмова з поясненням, а не виняток", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));

    for (const send of [
      () => dataProvider.sendJson("PUT", "modules/x", {}),
      () => dataProvider.postJson("import/tools/preview", {}),
    ]) {
      const result = await send();
      expect([result.ok, result.status]).toEqual([false, 0]);
      expect(result.message).toMatch(/[а-яіїє]/i);
    }
  });

  it("завершена сесія — не «сервер недоступний»: про неї має дізнатися react-admin", async () => {
    globalThis.fetch = vi.fn(async () => answer({}, 401));

    await expect(dataProvider.sendJson("PUT", "modules/x", {})).rejects.toMatchObject({ status: 401 });
  });
});
