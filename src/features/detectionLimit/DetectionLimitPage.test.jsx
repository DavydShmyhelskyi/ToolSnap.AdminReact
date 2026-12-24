import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getResource = vi.fn();
const sendJson = vi.fn();
const deleteAction = vi.fn();
const notify = vi.fn();

vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => ({ getResource, sendJson, deleteAction }),
  useNotify: () => notify,
}));

import { DetectionLimitPage } from "./DetectionLimitPage";
import { parseLimit } from "./limit";

const companies = [
  { companyId: "c1", name: "Будівельник", dailyLimit: null, effectiveLimit: 50 },
  { companyId: "c2", name: "Електромонтаж", dailyLimit: 120, effectiveLimit: 120 },
];

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DetectionLimitPage />
    </QueryClientProvider>,
  );

describe("Ліміт розпізнавань", () => {
  beforeEach(() => {
    getResource.mockReset();
    sendJson.mockReset();
    deleteAction.mockReset();
    notify.mockReset();
    getResource.mockImplementation((path) =>
      Promise.resolve(path.endsWith("companies") ? companies : { dailyLimit: 50 }),
    );
    sendJson.mockResolvedValue({ ok: true, status: 200, data: {} });
    deleteAction.mockResolvedValue(undefined);
  });

  it("приймає лише ціле від 0 до 100000", () => {
    expect(parseLimit("50")).toBe(50);
    expect(parseLimit(" 0 ")).toBe(0);
    expect(parseLimit("-1")).toBeNull();
    expect(parseLimit("1.5")).toBeNull();
    expect(parseLimit("100001")).toBeNull();
    expect(parseLimit("")).toBeNull();
  });

  it("показує типовий ліміт і компанії лише з назвою та лімітом", async () => {
    renderPage();

    expect(await screen.findByDisplayValue("50")).toBeInTheDocument();
    expect(await screen.findByText("Будівельник")).toBeInTheDocument();
    expect(screen.getByDisplayValue("120")).toBeInTheDocument();
  });

  it("зберігає типовий ліміт", async () => {
    renderPage();
    const input = await screen.findByLabelText("Розпізнавань на добу");

    fireEvent.change(input, { target: { value: "80" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Зберегти" })[0]);

    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("PUT", "system/detection-limit", { dailyLimit: 80 }),
    );
  });

  it("задає окремий ліміт компанії й повертає типовий", async () => {
    renderPage();
    const input = await screen.findByLabelText("Окремий ліміт: Будівельник");

    fireEvent.change(input, { target: { value: "10" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Зберегти" })[1]);
    await waitFor(() =>
      expect(sendJson).toHaveBeenCalledWith("PUT", "system/detection-limit/companies/c1", { dailyLimit: 10 }),
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Як системний" })[1]);
    await waitFor(() => expect(deleteAction).toHaveBeenCalledWith("system/detection-limit/companies/c2"));
  });

  it("не дає зберегти неправильне значення", async () => {
    renderPage();
    const input = await screen.findByLabelText("Розпізнавань на добу");

    fireEvent.change(input, { target: { value: "-5" } });

    expect(screen.getAllByRole("button", { name: "Зберегти" })[0]).toBeDisabled();
    expect(screen.getByText("Ціле число від 0 до 100000")).toBeInTheDocument();
  });

  it("шукає компанію за назвою", async () => {
    renderPage();
    await screen.findByText("Будівельник");

    fireEvent.change(screen.getByLabelText("Пошук компанії за назвою"), { target: { value: "електро" } });

    expect(screen.queryByText("Будівельник")).not.toBeInTheDocument();
    expect(screen.getByText("Електромонтаж")).toBeInTheDocument();
  });

  it("помилку завантаження показує, а не порожній список", async () => {
    getResource.mockRejectedValue(new Error("403"));
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Не вдалося завантажити ліміти");
  });
});
