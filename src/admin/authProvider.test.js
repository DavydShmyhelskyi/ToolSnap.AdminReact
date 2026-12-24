import { afterEach, describe, expect, it, vi } from "vitest";
import authProvider from "./authProvider";
import { tokenManager } from "../utils/tokenManager";

describe("вхід паролем", () => {
  const refuse = (status, code, message) => {
    globalThis.fetch = vi.fn(
      async () => new Response(JSON.stringify({ code, params: {}, message }), { status }),
    );
  };

  it("відмова сервера показується мовою панелі, а не текстом сервера", async () => {
    refuse(401, "invalid_credentials", "Invalid email or password.");

    await expect(authProvider.login({ login: "a", password: "wrong-1" })).rejects.toThrow(
      "Неправильний логін або пароль.",
    );
  });

  it("блокування після невдач пояснюється", async () => {
    refuse(429, "too_many_attempts", "Забагато спроб. Спробуйте трохи пізніше.");

    await expect(authProvider.login({ login: "a", password: "wrong-1" })).rejects.toThrow("Забагато спроб");
  });
});

describe("перше відкриття панелі", () => {
  it("без токена веде на вхід і не показує помилку", async () => {
    await expect(authProvider.checkAuth()).rejects.toEqual({ message: false });
  });
});

describe("сесія й права", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    tokenManager.clearTokens();
  });
  const signedIn = (role = "owner") => {
    tokenManager.setAccessToken("a.b.c");
    tokenManager.setUserInfo({ id: "u1", role });
  };

  it.each([500, 502, 429])("відповідь %s під час перевірки не викидає з панелі", async (status) => {
    signedIn();
    globalThis.fetch = vi.fn(async () => new Response("", { status }));

    await expect(authProvider.checkAuth()).resolves.toBeUndefined();
    expect(tokenManager.getUserInfo()?.id).toBe("u1");
  });

  it("403 на дію й обрив зв'язку — не кінець сесії, відхилений токен — кінець", async () => {
    signedIn();
    await expect(authProvider.checkError({ status: 403 })).resolves.toBeUndefined();
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("offline"));
    await expect(authProvider.checkError({ status: 401 })).resolves.toBeUndefined();
    expect(tokenManager.getUserInfo()?.id).toBe("u1");

    globalThis.fetch = vi.fn(async () => new Response("", { status: 401 }));
    await expect(authProvider.checkError({ status: 401 })).rejects.toBeUndefined();
    expect(tokenManager.getUserInfo()).toBeNull();
  });

  it("сервер недоступний під час входу — зрозумілий текст", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(authProvider.login({ login: "a", password: "b" })).rejects.toThrow("Сервер недоступний");
  });

  it("розробник із правом «перегляд» не бачить правки, а з «редагуванням» — бачить", async () => {
    signedIn("appdeveloper");
    window.localStorage.setItem(
      "toolsnap.developerCompany",
      JSON.stringify({
        permissions: { "tools.catalog": "view", "settings.dictionaries": "edit" },
        expiresAt: new Date(Date.now() + 1e6),
      }),
    );

    const can = (resource, action) => authProvider.canAccess({ resource, action });
    expect(
      await Promise.all([
        can("tools", "list"),
        can("tools", "edit"),
        can("tools", "create"),
        can("brands", "create"),
      ]),
    ).toEqual([true, false, false, true]);
  });
});
