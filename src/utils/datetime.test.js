import { expect, it } from "vitest";
import { toLocalInput } from "./datetime";

it("поле часу показує місцевий час, і збереження без змін його не зсуває", () => {
  const moment = new Date(2026, 6, 15, 18, 0).toISOString();

  expect(toLocalInput(moment)).toBe("2026-07-15T18:00");
  expect(new Date(toLocalInput(moment)).toISOString()).toBe(moment);
  expect(toLocalInput(null)).toBe("");
});
