import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const login = vi.fn();
vi.mock("react-admin", () => ({ useLogin: () => login }));

import CodeLogin from "./CodeLogin";

const started = {
  requestId: "11111111-1111-1111-1111-111111111111",
  code: "482913",
  secret: "s3cret",
  expiresAt: new Date(Date.now() + 120_000).toISOString(),
};

const respond = (status, body) => Promise.resolve({ ok: status < 300, status, json: async () => body });

// Натискає «Увійти через застосунок» і чекає, поки код зʼявиться на екрані.
const open = async () => {
  fireEvent.click(screen.getByRole("button", { name: "Увійти через застосунок" }));
  await act(async () => {});
};

describe("вхід у панель за кодом", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    login.mockReset();
    globalThis.fetch = vi.fn(() => respond(200, started));
  });
  afterEach(() => vi.useRealTimers());

  it("показує код, а секрет лише передає серверу", async () => {
    login.mockRejectedValue(Object.assign(new Error("Очікуємо"), { pending: true }));
    render(<CodeLogin />);
    await open();

    expect(screen.getByLabelText("Код входу")).toHaveTextContent("482913");
    expect(document.body).not.toHaveTextContent("s3cret");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });
    expect(login).toHaveBeenCalledWith({ requestId: started.requestId, secret: "s3cret" });
  });

  it("зупиняється й пояснює, якщо вхід відхилено", async () => {
    login.mockRejectedValue(new Error("Вхід відхилено в застосунку."));
    render(<CodeLogin />);
    await open();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });

    expect(screen.getByText("Вхід відхилено в застосунку.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Код входу")).toBeNull();
    const calls = login.mock.calls.length;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(6000);
    });
    expect(login.mock.calls.length).toBe(calls);
  });

  it("не накладає опитування, поки попередня відповідь ще не прийшла", async () => {
    login.mockImplementation(() => new Promise(() => {}));
    render(<CodeLogin />);
    await open();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(8100);
    });

    expect(login).toHaveBeenCalledTimes(1);
  });

  it("за дві хвилини без підтвердження код гасне", async () => {
    login.mockRejectedValue(Object.assign(new Error("Очікуємо"), { pending: true }));
    render(<CodeLogin />);
    await open();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(121_000);
    });

    expect(screen.getByText("Код прострочено. Запросіть новий.")).toBeInTheDocument();
  });

  it("пояснює, коли просять код надто часто", async () => {
    globalThis.fetch = vi.fn(() => respond(429, {}));
    render(<CodeLogin />);
    await open();

    expect(screen.getByText("Забагато спроб. Зачекайте хвилину.")).toBeInTheDocument();
  });
});
