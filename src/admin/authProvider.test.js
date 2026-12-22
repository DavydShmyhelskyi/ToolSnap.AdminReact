import { describe, expect, it, vi } from "vitest";
import authProvider from "./authProvider";

describe("вхід паролем", () => {
  const refuse = (status, code, message) => {
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ code, params: {}, message }), { status }));
  };

  it("відмова сервера показується мовою панелі, а не текстом сервера", async () => {
    refuse(401, "invalid_credentials", "Invalid email or password.");

    await expect(authProvider.login({ login: "a", password: "wrong-1" }))
      .rejects.toThrow("Неправильний логін або пароль.");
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
