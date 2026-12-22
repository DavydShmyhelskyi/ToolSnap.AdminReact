import { beforeEach, describe, expect, it, vi } from "vitest";
import { tokenManager } from "./tokenManager";

const refreshed = () => new Response(JSON.stringify({ id: "u1", accessToken: "new-token", role: "owner" }), { status: 200 });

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
});
