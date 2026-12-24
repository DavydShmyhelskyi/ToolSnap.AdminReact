import { describe, expect, it } from "vitest";
import { attentionText, needsAttention } from "../utils/attention";

describe("позначки «потребує уваги»", () => {
  const flags = [
    { subjectType: "tool_assignment", subjectId: "a", code: "manual", reviewedAt: null },
    { subjectType: "tool_assignment", subjectId: "b", code: "manual", reviewedAt: "2026-12-12T10:00:00Z" },
    { subjectType: "tool_assignment", subjectId: "c", code: "verify_pending", reviewedAt: null },
    { subjectType: "tool_transfer", subjectId: "d", code: "no_location", reviewedAt: null },
  ];

  it("у фільтрі лише неперевірені позначки свого типу", () => {
    expect([...needsAttention(flags, "tool_assignment")]).toEqual(["a"]);
    expect([...needsAttention(flags, "tool_transfer")]).toEqual(["d"]);
  });

  it("текст називає дію, відстань і розпізнане", () => {
    expect(attentionText({ action: "take", code: "far_from_location", details: "222" })).toBe(
      "Взяття: 222 м від локації",
    );
    expect(attentionText({ action: "return", code: "wrong_tool", details: "пила makita" })).toBe(
      "Повернення: розпізнано «пила makita»",
    );
    expect(attentionText({ action: "take", code: "vehicle_in_repair", details: "підтікає рідина" })).toBe(
      "Взяття. Причина: підтікає рідина",
    );
  });
});
