import { afterEach, expect, it, vi } from "vitest";
import { defaultPeriod } from "./period";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("після опівночі «сьогодні» — уже новий день, хоча за UTC ще вчора", () => {
  // Київ узимку: UTC+2. Пояс задано явно, бо в CI він інший.
  vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-120);
  vi.useFakeTimers({ now: new Date("2026-12-24T22:46:00Z") });

  expect(defaultPeriod()).toEqual({ from: "2026-11-26", to: "2026-12-25" });
});
