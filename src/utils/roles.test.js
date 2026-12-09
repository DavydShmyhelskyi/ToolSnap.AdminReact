import { describe, expect, it } from "vitest";
import { hasAccess, isAllowedInAdmin, normalizeRole, roleLabel } from "./roles";

describe("ролі панелі", () => {
  it("розпізнає назви ролей з сервера", () => {
    expect(normalizeRole("Owner")).toBe("owner");
    expect(normalizeRole("замовник")).toBe("owner");
    expect(normalizeRole("admin")).toBe("admin");
    expect(normalizeRole("worker")).toBe("worker");
    expect(normalizeRole("щось інше")).toBeNull();
  });

  it("відкриває панель лише власнику й адміністратору", () => {
    expect(isAllowedInAdmin("owner")).toBe(true);
    expect(isAllowedInAdmin("admin")).toBe(true);
    expect(isAllowedInAdmin("worker")).toBe(false);
    expect(isAllowedInAdmin(null)).toBe(false);
  });

  it("працівнику не дає ні людей, ні статистики", () => {
    expect(hasAccess("worker", "people")).toBe(false);
    expect(hasAccess("admin", "people")).toBe(true);
    expect(hasAccess("невідома", "people")).toBe(false);
  });

  it("показує власника як «Замовник»", () => {
    expect(roleLabel("owner")).toBe("Замовник");
  });
});
