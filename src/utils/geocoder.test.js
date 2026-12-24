import { beforeEach, describe, expect, it, vi } from "vitest";
import { fillCoordinates } from "./geocoder";

const row = (number, cells) => ({
  row: number,
  cells: { address: null, latitude: null, longitude: null, ...cells },
});
const hit = (lat, lon) => [{ lat: String(lat), lon: String(lon) }];

describe("fillCoordinates", () => {
  beforeEach(() => localStorage.clear());

  it("шукає лише рядки з адресою без координат і не чіпає решту", async () => {
    const lookup = vi.fn().mockResolvedValue(hit(50.1, 30.2));
    const rows = [
      row(3, { address: "Київ, Хрещатик 1" }),
      row(4, { address: "Львів", latitude: "49.8", longitude: "24.0" }),
      row(5, {}),
    ];
    const result = await fillCoordinates(rows, { lookup, pause: 0 });
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(result.rows[0].cells).toMatchObject({ latitude: "50.1", longitude: "30.2" });
    expect(result.rows[1]).toBe(rows[1]);
    expect(result.notFound).toEqual([]);
  });

  it("однакову адресу шукає один раз, а повторне завантаження бере з кешу", async () => {
    const lookup = vi.fn().mockResolvedValue(hit(1, 2));
    const rows = [row(3, { address: "Київ,  Склад 1" }), row(4, { address: "київ, склад 1" })];
    const first = await fillCoordinates(rows, { lookup, pause: 0 });
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(first.rows.every((r) => r.cells.latitude === "1")).toBe(true);

    await fillCoordinates(rows, { lookup, pause: 0 });
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it("повідомляє рядки без результату й дотримується ліміту запитів", async () => {
    const lookup = vi.fn().mockResolvedValueOnce([]).mockResolvedValue(hit(1, 2));
    const rows = [row(3, { address: "ніде" }), row(4, { address: "а" }), row(5, { address: "б" })];
    const result = await fillCoordinates(rows, { lookup, pause: 0, limit: 2 });
    expect(lookup).toHaveBeenCalledTimes(2);
    expect(result.notFound).toEqual([
      { row: 3, address: "ніде", reason: "notFound" },
      { row: 5, address: "б", reason: "limit" },
    ]);
  });

  it("служба відмовила посередині: знайдене до того лишається в кеші", async () => {
    const rows = [row(3, { address: "а" }), row(4, { address: "б" })];
    const failing = vi.fn().mockResolvedValueOnce(hit(1, 2)).mockRejectedValue(new Error("429"));
    await expect(fillCoordinates(rows, { lookup: failing, pause: 0 })).rejects.toThrow("429");

    const lookup = vi.fn().mockResolvedValue(hit(3, 4));
    await fillCoordinates(rows, { lookup, pause: 0 });
    expect(lookup.mock.calls.map(([address]) => address)).toEqual(["б"]);
  });

  it("тримає паузу між запитами", async () => {
    vi.useFakeTimers();
    const lookup = vi.fn().mockResolvedValue(hit(1, 2));
    const promise = fillCoordinates([row(3, { address: "а" }), row(4, { address: "б" })], {
      lookup,
      pause: 1100,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(lookup).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;
    expect(lookup).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
