import { describe, expect, it } from "vitest";
import { duration } from "./duration";

describe("duration", () => {
  it("показує години й хвилини", () => {
    expect(duration(510)).toBe("8 год 30 хв");
    expect(duration(480)).toBe("8 год");
    expect(duration(45)).toBe("45 хв");
    expect(duration(null)).toBe("—");
  });
});
