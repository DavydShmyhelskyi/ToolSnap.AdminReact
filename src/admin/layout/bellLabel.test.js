import { describe, expect, it } from "vitest";
import { bellLabel } from "./bellLabel";

describe("підпис дзвіночка", () => {
  it("називає кількість нових сповіщень з правильним закінченням", () => {
    expect(bellLabel(1)).toBe("Сповіщення: 1 нове");
    expect(bellLabel(3)).toBe("Сповіщення: 3 нові");
    expect(bellLabel(5)).toBe("Сповіщення: 5 нових");
    expect(bellLabel(11)).toBe("Сповіщення: 11 нових");
    expect(bellLabel(12)).toBe("Сповіщення: 12 нових");
    expect(bellLabel(21)).toBe("Сповіщення: 21 нове");
    expect(bellLabel(22)).toBe("Сповіщення: 22 нові");
  });

  it("каже, що нових немає", () => {
    expect(bellLabel(0)).toBe("Сповіщення: нових немає");
  });
});
