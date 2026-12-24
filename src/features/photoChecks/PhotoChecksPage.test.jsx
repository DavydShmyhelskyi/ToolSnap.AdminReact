import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { contractErrors } from "../../test/apiContract";

const getResource = vi.fn();
const sendJson = vi.fn();
const notify = vi.fn();
const refresh = vi.fn();
vi.mock("react-admin", async (load) => ({
  ...(await load()),
  Title: () => null,
  useDataProvider: () => ({ getResource, sendJson }),
  useNotify: () => notify,
  useRefresh: () => refresh,
}));

import { PhotoChecksPage } from "./PhotoChecksPage";

const check = (id, extra) => ({
  id,
  subjectType: "tool_assignment",
  subjectId: `a-${id}`,
  action: "return",
  toolId: "t1",
  toolTitle: "Дриль Bosch",
  serialNumber: `SN-${id}`,
  userId: "u1",
  userName: "Андрій Мельник",
  photoSessionId: `after-${id}`,
  previousSessionId: `before-${id}`,
  createdAt: "2026-12-24T10:00:00Z",
  status: "clean",
  waitReason: null,
  nextAttemptAt: null,
  mismatch: false,
  seenTool: null,
  damaged: false,
  comparable: true,
  findings: [],
  decision: null,
  decidedByName: null,
  decidedAt: null,
  decisionNote: null,
  ...extra,
});
const wrong = check("1", { status: "attention", mismatch: true, seenTool: "пила Makita", comparable: null });
const damaged = check("2", {
  status: "attention",
  damaged: true,
  findings: [{ uk: "Тріщина на корпусі", en: "A crack on the body", confidence: 0.9 }],
});
const clean = check("3");
const limited = check("4", { status: "waiting", waitReason: "limit", comparable: null });
const queued = check("5", { status: "waiting", waitReason: "queue", comparable: null });

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PhotoChecksPage />
    </QueryClientProvider>,
  );

const choose = async (label) => {
  fireEvent.mouseDown(screen.getByRole("combobox"));
  fireEvent.click(await screen.findByRole("option", { name: label }));
};

describe("перевірки фото", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getResource.mockImplementation((path) => {
      if (path.includes("/files")) return Promise.resolve([{ fileName: "1.jpg", content: "AAAA" }]);
      const rows =
        path === "photo-checks?open=true" ? [wrong, damaged] : [wrong, damaged, clean, limited, queued];
      expect(contractErrors("GET", "/photo-checks", rows)).toEqual([]);
      return Promise.resolve(rows);
    });
  });

  it("спершу показує лише те, що чекає рішення", async () => {
    show();
    expect(await screen.findByText("Інший інструмент")).toBeInTheDocument();
    expect(screen.getByText("Можливе пошкодження")).toBeInTheDocument();
    expect(getResource).toHaveBeenCalledWith("photo-checks?open=true");
    expect(screen.queryByText("Усе гаразд")).not.toBeInTheDocument();
  });

  it("окремо видно дії, які ще не вдалося перевірити", async () => {
    show();
    await screen.findByText("Інший інструмент");
    await choose("Не перевірено");
    expect(await screen.findByText(/вичерпано ліміт/)).toBeInTheDocument();
    // Звичайна черга — не «не перевірено».
    expect(screen.queryByText("Перевіряється")).not.toBeInTheDocument();
    await choose("Усі");
    expect(await screen.findByText("Перевіряється")).toBeInTheDocument();
    expect(screen.getByText("Усе гаразд")).toBeInTheDocument();
  });

  it("показує обидва фото, причину й надсилає рішення", async () => {
    sendJson.mockResolvedValue({ ok: true, data: {} });
    show();
    fireEvent.click(await screen.findByText(/SN-2/));

    expect(await screen.findByText(/Тріщина на корпусі \(упевненість 90 %\)/)).toBeInTheDocument();
    expect(screen.getByText("Попереднє фото")).toBeInTheDocument();
    expect(screen.getByText("Фото цієї дії")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Примітка"), { target: { value: " старе пошкодження " } });
    fireEvent.click(screen.getByRole("button", { name: "Відхилити" }));

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(sendJson).toHaveBeenCalledWith("PATCH", "photo-checks/2/decide", {
      confirmed: false,
      note: "старе пошкодження",
    });
  });

  it("без попереднього фото пояснює це, а помилку сервера показує", async () => {
    getResource.mockImplementation((path) =>
      Promise.resolve(path.includes("/files") ? [] : [{ ...wrong, previousSessionId: null }]),
    );
    sendJson.mockResolvedValue({ ok: false, message: "Рішення щодо цього фото вже є." });
    show();
    fireEvent.click(await screen.findByText(/SN-1/));
    expect(await screen.findByText("Вибрано «Дриль Bosch», а на фото: пила Makita")).toBeInTheDocument();
    expect(screen.getByText(/Попереднього фото немає/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Підтвердити" }));
    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith("Рішення щодо цього фото вже є.", { type: "error" }),
    );
    expect(refresh).not.toHaveBeenCalled();
  });
});
