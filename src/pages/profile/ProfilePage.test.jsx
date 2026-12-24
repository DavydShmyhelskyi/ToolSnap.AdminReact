import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let pending = { pendingEmail: null, expiresAt: null };
let role = "owner";
const sendJson = vi.fn();
const dataProvider = {
  sendJson,
  getResource: async (path) =>
    path === "auth/profile" ? { userId: "u1", fullName: "Олена", email: "old@test", role: "owner" } : pending,
};

vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => dataProvider,
  useGetIdentity: () => ({ refetch: vi.fn() }),
  useNotify: () => vi.fn(),
  usePermissions: () => ({ permissions: role }),
  useTranslate: () => (key) => (key === "ra.action.cancel" ? "Скасувати" : key),
}));
vi.mock("../../features/translations/languageSettings", () => ({
  useLanguageSettings: () => ({
    company: "uk",
    change: vi.fn(),
    changeCompany: vi.fn(),
    isOwner: role === "owner",
  }),
  languageOptions: () => [],
}));
vi.mock("../../components/ThemeChoices", () => ({ ModeToggle: () => null, AccentPicker: () => null }));

import { SHOWCASE_KEY, tokenManager } from "../../utils/tokenManager";
import { ProfilePage } from "./ProfilePage";

const section = async (name) => within(await screen.findByRole("region", { name }));
const type = (field, value) => fireEvent.change(field, { target: { value } });
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
const open = async (row) => {
  const account = await section("Обліковий запис");
  fireEvent.click(account.getByRole("button", { name: `Змінити: ${row}` }));
  return within(await screen.findByRole("dialog"));
};

describe("профіль", () => {
  beforeEach(() => {
    pending = { pendingEmail: null, expiresAt: null };
    role = "owner";
    sendJson.mockReset();
    globalThis.fetch = vi.fn(async () => ({ ok: false }));
  });

  it("на сторінці немає полів паролів, а без фото кнопка камери одна — «Додати фото»", async () => {
    render(<ProfilePage />);
    await section("Обліковий запис");

    expect(document.querySelector('input[type="password"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Додати фото" })).toBeTruthy();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("у режимі презентації фото й ім'я — вигаданої людини, запис розробника не змінюється", async () => {
    tokenManager.setAccessToken("a.b.c");
    tokenManager.setUserInfo({ id: "d1", role: "appdeveloper", fullName: "Розробник" });
    window.sessionStorage.setItem(SHOWCASE_KEY, JSON.stringify({ id: "o1", name: "Олена", role: "owner" }));
    sendJson.mockResolvedValue({ ok: true });
    render(<ProfilePage />);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
    expect(globalThis.fetch.mock.calls[0][1].headers["X-Showcase-User"]).toBe("o1");

    const dialog = await open("Ім'я та прізвище");
    type(dialog.getByRole("textbox"), "Марія");
    fireEvent.click(dialog.getByRole("button", { name: "Зберегти" }));
    await closed();
    expect(tokenManager.getUserInfo().fullName).toBe("Розробник");
    tokenManager.clearTokens();
  });

  it("ім'я: «Зберегти» активна лише після зміни, успіх закриває вікно", async () => {
    sendJson.mockResolvedValue({ ok: true });
    render(<ProfilePage />);
    const dialog = await open("Ім'я та прізвище");
    const save = dialog.getByRole("button", { name: "Зберегти" });
    expect(save.disabled).toBe(true);

    type(dialog.getByLabelText(/Ім'я та прізвище/), "Олена К");
    fireEvent.click(save);

    await closed();
    expect(sendJson).toHaveBeenCalledWith("PUT", "users/u1", { fullName: "Олена К" });
  });

  it("нова пошта вимагає пароля, а далі видно «очікує підтвердження» з повтором і скасуванням", async () => {
    sendJson.mockResolvedValue({
      ok: true,
      data: { pendingEmail: "new@test", expiresAt: "2030-01-01T10:00:00Z" },
    });
    render(<ProfilePage />);
    const dialog = await open("Пошта");
    const send = dialog.getByRole("button", { name: "Надіслати лист із підтвердженням" });
    expect(send.disabled).toBe(true);

    type(dialog.getByLabelText(/Нова пошта/), " new@test ");
    type(dialog.getByLabelText(/Поточний пароль/), "secret1");
    expect(document.querySelector('input[autocomplete="username"]').value).toBe("old@test");
    fireEvent.click(send);

    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("POST", "users/u1/email-change", {
        newEmail: "new@test",
        currentPassword: "secret1",
      }),
    );
    await closed();
    const account = await section("Обліковий запис");
    await account.findByText("Очікує підтвердження нової пошти: new@test");

    fireEvent.click(account.getByRole("button", { name: "Надіслати ще раз" }));
    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("POST", "users/u1/email-change/resend", undefined),
    );
    fireEvent.click(account.getByRole("button", { name: "Скасувати зміну" }));
    await waitFor(() => expect(account.queryByText(/Очікує підтвердження/)).toBeNull());
    expect(sendJson).toHaveBeenLastCalledWith("DELETE", "users/u1/email-change", undefined);
  });

  it("у режимі журналу каже, що лист не надіслано", async () => {
    pending = { pendingEmail: null, expiresAt: null, notDelivered: true };
    render(<ProfilePage />);

    expect((await screen.findByText(/Листи не надсилаються/)).textContent).toContain("режимі журналу");
  });

  it("помилка лишає вікно відкритим, а після закриття поля порожні", async () => {
    sendJson.mockResolvedValue({ ok: false, message: "Неправильний поточний пароль" });
    render(<ProfilePage />);
    let dialog = await open("Пошта");

    type(dialog.getByLabelText(/Нова пошта/), "new@test");
    type(dialog.getByLabelText(/Поточний пароль/), "wrong");
    fireEvent.click(dialog.getByRole("button", { name: "Надіслати лист із підтвердженням" }));
    await dialog.findByText("Неправильний поточний пароль");
    fireEvent.click(dialog.getByRole("button", { name: "Скасувати" }));
    await closed();

    dialog = await open("Пошта");
    expect(dialog.getByLabelText(/Нова пошта/).value).toBe("");
    expect(dialog.getByLabelText(/Поточний пароль/).value).toBe("");
    expect(dialog.queryByText("Неправильний поточний пароль")).toBeNull();
  });

  it("пароль: невідповідність під полем повтору й без запиту; успіх закриває вікно", async () => {
    sendJson.mockResolvedValue({ ok: true });
    render(<ProfilePage />);
    const dialog = await open("Пароль");
    const fields = () => [
      dialog.getByLabelText(/Поточний пароль/),
      dialog.getByLabelText(/^Новий пароль/),
      dialog.getByLabelText(/Повторіть новий пароль/),
    ];
    const [current, next, repeat] = fields();
    expect([current.autocomplete, next.autocomplete, repeat.autocomplete]).toEqual([
      "current-password",
      "new-password",
      "new-password",
    ]);

    type(current, "secret1");
    // Ті самі вимоги, що й при реєстрації: шести символів замало.
    type(next, "qwerty");
    type(repeat, "qwerty");
    fireEvent.click(dialog.getByRole("button", { name: "Змінити пароль" }));
    await dialog.findByText(/велику й малу латинські літери та цифру/);
    expect(sendJson).not.toHaveBeenCalled();

    type(next, "Secret22");
    type(repeat, "Secret33");
    fireEvent.click(dialog.getByRole("button", { name: "Змінити пароль" }));

    await dialog.findByText("Новий пароль і підтвердження не збігаються");
    expect(repeat.getAttribute("aria-invalid")).toBe("true");
    expect(sendJson).not.toHaveBeenCalled();

    type(repeat, "Secret22");
    fireEvent.click(dialog.getByRole("button", { name: "Змінити пароль" }));
    await closed();
    expect(sendJson).toHaveBeenCalledWith("PATCH", "users/u1/change-password", {
      currentPassword: "secret1",
      newPassword: "Secret22",
    });
  });

  it("мову компанії бачить лише власник компанії", async () => {
    role = "admin";
    render(<ProfilePage />);
    const look = await section("Вигляд і мова");

    expect(look.getByRole("combobox", { name: "Мова" })).toBeTruthy();
    expect(look.queryByRole("combobox", { name: /Мова компанії/ })).toBeNull();
  });
});
