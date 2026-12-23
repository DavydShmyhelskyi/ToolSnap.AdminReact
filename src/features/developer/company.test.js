import { beforeEach, describe, expect, it, vi } from "vitest";
import { tokenManager } from "../../utils/tokenManager";
import { developerCompany } from "./company";

const visit = { companyId: "c1", name: "Демо", permissions: {}, expiresAt: new Date(Date.now() + 3_600_000).toISOString() };

describe("компанія, у яку зайшов розробник", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("toolsnap.developerCompany", JSON.stringify(visit));
  });

  it("діє лише для розробника: замовник на тому самому комп'ютері бачить своє", () => {
    tokenManager.setUserInfo({ id: "1", role: "appdeveloper" });
    expect(developerCompany()?.name).toBe("Демо");
    tokenManager.setUserInfo({ id: "2", role: "owner" });
    expect(developerCompany()).toBeNull();
  });

  it("вихід її забуває", () => {
    tokenManager.clearTokens();
    expect(window.localStorage.getItem("toolsnap.developerCompany")).toBeNull();
  });

  it("в іншій вкладці вийшли з компанії чи зайшли в іншу: ця вкладка запит не надсилає", async () => {
    vi.resetModules();
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    window.localStorage.setItem("user_info", JSON.stringify({ id: "1", role: "appdeveloper" }));
    const { leaveIfChanged, canEditHere } = await import("./company");
    expect(leaveIfChanged).not.toThrow();
    expect(canEditHere("tools.catalog")).toBe(false);

    window.localStorage.setItem("toolsnap.developerCompany", JSON.stringify({ ...visit, companyId: "c2" }));
    expect(leaveIfChanged).toThrow();
    window.localStorage.removeItem("toolsnap.developerCompany");
    expect(leaveIfChanged).toThrow();
    expect(assign).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
