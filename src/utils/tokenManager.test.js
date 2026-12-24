import { beforeEach, describe, expect, it, vi } from "vitest";
import { tokenManager } from "./tokenManager";

const refreshed = () =>
  new Response(JSON.stringify({ id: "u1", accessToken: "new-token", role: "owner" }), { status: 200 });

describe("токен панелі", () => {
  beforeEach(() => {
    tokenManager.clearTokens();
    localStorage.clear();
  });

  it("не потрапляє в сховище браузера", () => {
    tokenManager.setAccessToken("secret-token");

    expect(tokenManager.getAccessToken()).toBe("secret-token");
    expect(JSON.stringify({ ...localStorage })).not.toContain("secret-token");
    expect(JSON.stringify({ ...sessionStorage })).not.toContain("secret-token");
  });

  it("після перезавантаження береться за cookie, одним запитом на всю сторінку", async () => {
    tokenManager.setUserInfo({ id: "u1", role: "owner" });
    globalThis.fetch = vi.fn(async () => refreshed());

    const tokens = await Promise.all([tokenManager.ensureAccessToken(), tokenManager.ensureAccessToken()]);

    expect(tokens).toEqual(["new-token", "new-token"]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][1]).toMatchObject({ method: "POST", credentials: "include" });
  });

  it("хто ще не входив, того сервер не турбує", async () => {
    globalThis.fetch = vi.fn();

    expect(await tokenManager.ensureAccessToken()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("сервер перезапускається — сесія лишається; явна відмова її закриває", async () => {
    tokenManager.setUserInfo({ id: "u1", role: "owner" });
    globalThis.fetch = vi.fn(async () => new Response("", { status: 502 }));
    await expect(tokenManager.refreshAccessToken()).rejects.toMatchObject({ networkError: true });
    expect(tokenManager.getUserInfo()?.id).toBe("u1");

    globalThis.fetch = vi.fn(async () => new Response("", { status: 401 }));
    await expect(tokenManager.refreshAccessToken()).rejects.toMatchObject({ networkError: false });
    expect(tokenManager.getUserInfo()).toBeNull();
  });

  it("в іншій вкладці ввійшла інша людина: сторінка перезавантажується, токен їй не дістається", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    tokenManager.setUserInfo({ id: "u2", role: "owner" });
    globalThis.fetch = vi.fn(async () => refreshed());

    await expect(tokenManager.refreshAccessToken()).rejects.toThrow("інша людина");
    expect(reload).toHaveBeenCalled();
    expect(tokenManager.getAccessToken()).toBeNull();
    vi.unstubAllGlobals();
  });

  it("роль змінили: сторінка відкривається заново вже з новою, навіть якщо сховище оновила сусідня вкладка", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    tokenManager.setUserInfo({ id: "u1", role: "admin" });
    localStorage.setItem("user_info", JSON.stringify({ id: "u1", role: "owner" }));
    globalThis.fetch = vi.fn(async () => refreshed());

    await expect(tokenManager.refreshAccessToken()).rejects.toMatchObject({ networkError: true });
    expect(assign).toHaveBeenCalledWith("/");
    expect(tokenManager.getUserInfo().role).toBe("owner");
    expect(await tokenManager.refreshAccessToken()).toBe("new-token");

    // Сторінку щойно відкрили: меню ще за старою роллю зі сховища.
    tokenManager.clearTokens();
    localStorage.setItem("user_info", JSON.stringify({ id: "u1", role: "admin" }));
    await expect(tokenManager.ensureAccessToken()).rejects.toMatchObject({ networkError: true });
    expect(assign).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it("вкладки оновлюють токен по черзі", async () => {
    const request = vi.fn((_name, work) => work());
    vi.stubGlobal("navigator", { ...window.navigator, locks: { request } });
    globalThis.fetch = vi.fn(async () => refreshed());

    await tokenManager.refreshAccessToken();
    expect(request).toHaveBeenCalledWith("toolsnap-refresh", expect.any(Function));
    vi.unstubAllGlobals();
  });

  it("вихід без зв'язку завершується, коли зв'язок з'явився, і забирає адреси об'єктів", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    tokenManager.setUserInfo({ id: "u1", role: "owner" });
    localStorage.setItem("toolsnap.geocode.v1", "{}");
    globalThis.fetch = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValue(new Response(null, { status: 204 }));

    await tokenManager.revokeToken();
    expect([tokenManager.getUserInfo(), localStorage.getItem("toolsnap.geocode.v1")]).toEqual([null, null]);
    const late = tokenManager.finishLogout();
    // Нова людина ввійшла, поки відповідь ішла: її сесії це не стосується.
    tokenManager.setUserInfo({ id: "u2", role: "admin" });
    await late;
    expect(tokenManager.getUserInfo()?.id).toBe("u2");
    await tokenManager.finishLogout();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
