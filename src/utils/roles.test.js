import { describe, expect, it } from "vitest";
import { hasAccess, isAllowedInAdmin, isAppDeveloper, normalizeRole, roleLabel } from "./roles";

describe("ролі панелі", () => {
  it("розпізнає назви ролей з сервера", () => {
    expect(normalizeRole("Owner")).toBe("owner");
    expect(normalizeRole("власник компанії")).toBe("owner");
    // Стара назва тієї самої ролі.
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

  it("показує власника як «Власник компанії»", () => {
    expect(roleLabel("owner")).toBe("Власник компанії");
  });

  it("пускає розробника застосунку лише до системних налаштувань", () => {
    expect(isAllowedInAdmin("appdeveloper")).toBe(true);
    expect(isAppDeveloper("AppDeveloper")).toBe(true);
    expect(hasAccess("appdeveloper", "system")).toBe(true);
    for (const area of ["catalog", "operations", "reports", "finance", "people", "locations"])
      expect(hasAccess("appdeveloper", area)).toBe(false);
    expect(hasAccess("owner", "system")).toBe(false);
  });
});
