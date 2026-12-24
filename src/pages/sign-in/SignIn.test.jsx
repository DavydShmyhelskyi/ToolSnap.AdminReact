import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const login = vi.fn();
vi.mock("react-admin", () => ({ useLogin: () => login }));

import SignIn from "./SignIn";

const methods = (password) => {
  globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => ({ password }) }));
};

describe("сторінка входу", () => {
  beforeEach(() => login.mockReset());

  it("пароль — основна дія з атрибутами для менеджера паролів, застосунок — другорядна", async () => {
    methods(true);
    render(<SignIn />);

    const name = screen.getByRole("textbox", { name: /Пошта, телефон/ });
    const password = document.getElementById("password");
    expect([name.name, name.autocomplete]).toEqual(["username", "username"]);
    expect([password.name, password.autocomplete]).toEqual(["password", "current-password"]);
    expect(screen.getByRole("button", { name: "Увійти" }).className).toContain("MuiButton-contained");
    expect(screen.getByRole("button", { name: "Увійти через застосунок" }).className).toContain(
      "MuiButton-outlined",
    );
    expect(document.body.textContent).not.toContain("розробка");

    fireEvent.change(name, { target: { value: " owner@test " } });
    fireEvent.change(password, { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Увійти" }));
    await waitFor(() => expect(login).toHaveBeenCalledWith({ login: "owner@test", password: "secret1" }));
  });

  it("порожні поля пояснюються й нічого не надсилають", () => {
    methods(true);
    render(<SignIn />);

    fireEvent.click(screen.getByRole("button", { name: "Увійти" }));

    expect(login).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: /Пошта, телефон/ }).getAttribute("aria-invalid")).toBe("true");
  });

  it("якщо сервер не відповів про способи входу, форма пароля лишається", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("offline");
    });
    render(<SignIn />);

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
    expect(document.getElementById("password")).not.toBeNull();
  });

  it("де сервер пароль не приймає, лишається тільки вхід через застосунок", async () => {
    methods(false);
    render(<SignIn />);

    await waitFor(() => expect(document.getElementById("password")).toBeNull());
    expect(screen.getByRole("button", { name: "Увійти через застосунок" }).className).toContain(
      "MuiButton-contained",
    );
  });
});
