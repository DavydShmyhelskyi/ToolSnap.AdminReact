import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let pending = { pendingEmail: null, expiresAt: null };
const sendJson = vi.fn();
const dataProvider = {
  sendJson,
  getResource: async (path) =>
    path === "auth/profile"
      ? { userId: "u1", fullName: "Олена", email: "old@test", role: "owner" }
      : pending,
};

vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => dataProvider,
  useGetIdentity: () => ({ refetch: vi.fn() }),
  useNotify: () => vi.fn(),
}));
vi.mock("../../features/translations/LanguageCard", () => ({ LanguageCard: () => null }));
vi.mock("../../components/ThemeChoices", () => ({ ThemeChoices: () => null }));

import { ProfilePage } from "./ProfilePage";

const section = async (name) => within(await screen.findByRole("region", { name }));
const type = (field, value) => fireEvent.change(field, { target: { value } });

describe("профіль", () => {
  beforeEach(() => {
    pending = { pendingEmail: null, expiresAt: null };
    sendJson.mockReset();
    globalThis.fetch = vi.fn(async () => ({ ok: false }));
  });

  it("нова пошта вимагає пароля, а далі видно «очікує підтвердження» з повтором і скасуванням", async () => {
    sendJson.mockResolvedValue({ ok: true, data: { pendingEmail: "new@test", expiresAt: "2030-01-01T10:00:00Z" } });
    render(<ProfilePage />);
    const email = await section("Пошта");
    const send = email.getByRole("button", { name: "Надіслати лист із підтвердженням" });
    expect(send.disabled).toBe(true);

    type(email.getByLabelText(/Нова пошта/), " new@test ");
    type(email.getByLabelText(/Поточний пароль/), "secret1");
    fireEvent.click(send);

    await waitFor(() => expect(sendJson).toHaveBeenCalledWith("POST", "users/u1/email-change",
      { newEmail: "new@test", currentPassword: "secret1" }));
    await email.findByText("Очікує підтвердження нової пошти: new@test");
    expect(email.getByText("old@test")).toBeTruthy();

    fireEvent.click(email.getByRole("button", { name: "Надіслати ще раз" }));
    await waitFor(() => expect(sendJson).toHaveBeenCalledWith("POST", "users/u1/email-change/resend", undefined));
    fireEvent.click(email.getByRole("button", { name: "Скасувати зміну" }));
    await waitFor(() => expect(email.queryByText(/Очікує підтвердження/)).toBeNull());
    expect(sendJson).toHaveBeenLastCalledWith("DELETE", "users/u1/email-change", undefined);
  });

  it("у режимі журналу каже, що лист не надіслано", async () => {
    pending = { pendingEmail: null, expiresAt: null, notDelivered: true };
    render(<ProfilePage />);

    expect(await (await section("Пошта")).findByText(/Листи не надсилаються: сервер у режимі журналу/)).toBeTruthy();
  });

  it("без режиму журналу попередження немає", async () => {
    render(<ProfilePage />);
    const email = await section("Пошта");

    expect(email.queryByText(/режимі журналу/)).toBeNull();
  });

  it("відмова сервера показується в розділі пошти", async () => {
    sendJson.mockResolvedValue({ ok: false, message: "Неправильний чинний пароль." });
    render(<ProfilePage />);
    const email = await section("Пошта");

    type(email.getByLabelText(/Нова пошта/), "new@test");
    type(email.getByLabelText(/Поточний пароль/), "wrong1");
    fireEvent.click(email.getByRole("button", { name: "Надіслати лист із підтвердженням" }));

    expect(await email.findByText("Неправильний чинний пароль.")).toBeTruthy();
  });

  it("ім'я зберігається без пошти й ролі; паролі, що не збігаються, не надсилаються", async () => {
    sendJson.mockResolvedValue({ ok: true });
    render(<ProfilePage />);
    const details = await section("Особисті дані");
    type(details.getByLabelText(/Ім'я та прізвище/), "Олена К.");
    fireEvent.click(details.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(sendJson).toHaveBeenCalledWith("PUT", "users/u1", { fullName: "Олена К." }));

    sendJson.mockClear();
    const password = await section("Змінити пароль");
    type(password.getByLabelText(/Поточний пароль/), "secret1");
    type(password.getByLabelText(/^Новий пароль/), "another1");
    type(password.getByLabelText(/Повторіть/), "another2");
    fireEvent.click(password.getByRole("button", { name: "Змінити пароль" }));

    expect(await password.findByText("Новий пароль і підтвердження не збігаються")).toBeTruthy();
    expect(sendJson).not.toHaveBeenCalled();
  });
});
