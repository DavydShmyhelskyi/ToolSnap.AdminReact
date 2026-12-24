import { webcrypto } from "node:crypto";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildTemplate, XLSX_MIME } from "./excel";
import { limits, locationsSchema, toolsSchema, workersSchema } from "./testSchemas";

const dataProvider = { getResource: vi.fn(), postJson: vi.fn() };

vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => dataProvider,
}));

import { ImportPage } from "./ImportPage";

const schemas = {
  maxRows: limits.maxRows,
  maxFileMegabytes: limits.maxFileMegabytes,
  types: [toolsSchema, workersSchema, locationsSchema],
};

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ImportPage />
    </QueryClientProvider>,
  );

// Файл-книга з одним рядком даних у третьому рядку.
const xlsx = async (schema, values) => {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await buildTemplate(schema, limits));
  workbook.getWorksheet("Дані").getRow(3).values = values;
  return new File([await workbook.xlsx.writeBuffer()], "дані.xlsx");
};

const upload = async (file) => {
  fireEvent.change(screen.getByTestId("import-file"), { target: { files: [file] } });
  await screen.findByText(/Файл: дані.xlsx/);
};

const result = (extra = {}) => ({
  ok: true,
  status: 200,
  data: {
    applied: false,
    alreadyImported: false,
    created: 1,
    updated: 0,
    skipped: 0,
    errors: [],
    notes: [],
    ...extra,
  },
});

describe("Імпорт", () => {
  // Сторінка завантажує exceljs лише за потреби. Перше завантаження на зайнятому комп'ютері довше за очікування в
  // тестах, тому робимо його тут: далі тести перевіряють сторінку, а не швидкість диска.
  beforeAll(() => import("exceljs"), 60_000);

  beforeEach(() => {
    if (!globalThis.crypto?.subtle) globalThis.crypto = webcrypto;
    dataProvider.getResource.mockReset().mockResolvedValue(schemas);
    dataProvider.postJson.mockReset();
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
    localStorage.clear();
  });

  it("показує вкладки за типами з сервера й смугу кроків", async () => {
    renderPage();

    expect(await screen.findByRole("tab", { name: "Інструменти" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Працівники" })).toBeInTheDocument();
    expect(screen.getByLabelText("Кроки імпорту")).toHaveTextContent("1. Шаблон");
    expect(screen.getByLabelText("Кроки імпорту")).toHaveTextContent("5. Імпорт");
  });

  it("кнопка «і» біля розділу відкриває загальну інструкцію, біля вкладки — її власну", async () => {
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });

    fireEvent.click(screen.getByLabelText("Загальна інструкція з імпорту"));
    const general = await screen.findByRole("complementary", { name: "Імпорт з Excel" });
    expect(general).toHaveTextContent("Усе або нічого");
    expect(general).toHaveTextContent(`Не більше ${limits.maxRows} рядків`);
    expect(general).toHaveTextContent("Фото й інші файли через Excel не імпортуються");
    fireEvent.keyDown(general, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("complementary", { name: "Імпорт з Excel" })).toBeNull());

    fireEvent.click(screen.getByLabelText("Інструкція: Інструменти"));
    const tab = await screen.findByRole("complementary", { name: "Інструменти" });
    expect(tab).toHaveTextContent("Серійний номер");
    expect(tab).toHaveTextContent("Типові помилки");
  });

  it("«Завантажити шаблон» віддає файл .xlsx зі схеми", async () => {
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });

    fireEvent.click(screen.getByRole("button", { name: "Завантажити шаблон" }));

    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob)));
    const blob = URL.createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe(XLSX_MIME);
    expect(blob.size).toBeGreaterThan(1000);
  });

  it("після файлу показує перевірку, а «Імпортувати» вмикається лише без помилок", async () => {
    dataProvider.postJson.mockResolvedValue(result({ created: 1 }));
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });

    await upload(await xlsx(toolsSchema, ["дриль", "доступний", "SN-1"]));

    expect(await screen.findByText("Буде створено")).toBeInTheDocument();
    expect(dataProvider.postJson).toHaveBeenCalledWith(
      "import/tools/preview",
      expect.objectContaining({
        mode: "skip",
        fileHash: expect.stringMatching(/^[0-9a-f]{64}$/),
        rows: [expect.objectContaining({ row: 3, cells: expect.objectContaining({ serialNumber: "SN-1" }) })],
      }),
    );
    expect(screen.getByRole("button", { name: "Імпортувати" })).toBeEnabled();
  });

  it("помилки рядків показано таблицею, імпорт заблоковано, звіт можна завантажити", async () => {
    dataProvider.postJson.mockResolvedValue(
      result({
        created: 0,
        errors: [{ row: 3, column: "toolType", message: "Типу «x» немає в довіднику." }],
      }),
    );
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });

    await upload(await xlsx(toolsSchema, ["x", "доступний"]));

    const table = await screen.findByRole("table");
    expect(within(table).getByText("Типу «x» немає в довіднику.")).toBeInTheDocument();
    expect(within(table).getByText("Тип")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Імпортувати" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Завантажити звіт про помилки" }));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob)));
  });

  it("формула в клітинці не йде на сервер", async () => {
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await buildTemplate(toolsSchema, limits));
    const row = workbook.getWorksheet("Дані").getRow(3);
    row.values = ["дриль", "доступний"];
    row.getCell(3).value = { formula: "1+1", result: 2 };

    await upload(new File([await workbook.xlsx.writeBuffer()], "дані.xlsx"));

    expect(await screen.findByText(/містить формулу/)).toBeInTheDocument();
    expect(dataProvider.postJson).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Імпортувати" })).toBeDisabled();
  });

  it("імпорт відправляє той самий файл і показує підсумок", async () => {
    dataProvider.postJson
      .mockResolvedValueOnce(result({ created: 1 }))
      .mockResolvedValueOnce(result({ applied: true, created: 1 }));
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });
    await upload(await xlsx(toolsSchema, ["дриль", "доступний"]));
    await screen.findByText("Буде створено");

    fireEvent.click(screen.getByRole("button", { name: "Імпортувати" }));

    expect(await screen.findByText(/Готово: створено 1/)).toBeInTheDocument();
    const [preview, commit] = dataProvider.postJson.mock.calls;
    expect(commit[0]).toBe("import/tools/commit");
    expect(commit[1].fileHash).toBe(preview[1].fileHash);
  });

  it("повторний файл пояснюється, а обмежена підписка — окремим повідомленням", async () => {
    dataProvider.postJson
      .mockResolvedValueOnce(result())
      .mockResolvedValueOnce(result({ alreadyImported: true }));
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });
    await upload(await xlsx(toolsSchema, ["дриль", "доступний"]));
    await screen.findByText("Буде створено");
    fireEvent.click(screen.getByRole("button", { name: "Імпортувати" }));
    expect(await screen.findByText(/уже імпортовано раніше/)).toBeInTheDocument();

    dataProvider.postJson.mockReset().mockResolvedValue({ ok: false, status: 402, data: null, message: "" });
    await upload(await xlsx(toolsSchema, ["дриль", "доступний"]));
    expect(await screen.findByText(/потрібна оплачена підписка/)).toBeInTheDocument();
  });

  it("файли не .xlsx відхиляються до відправки", async () => {
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });

    fireEvent.change(screen.getByTestId("import-file"), {
      target: { files: [new File(["a,b"], "дані.csv")] },
    });

    expect(await screen.findByText(/Потрібен файл у форматі .xlsx/)).toBeInTheDocument();
    expect(dataProvider.postJson).not.toHaveBeenCalled();
  });

  it("тимчасові паролі працівників показуються один раз у вікні", async () => {
    dataProvider.postJson
      .mockResolvedValueOnce(result())
      .mockResolvedValueOnce(
        result({ applied: true, notes: [{ row: 3, key: "ivanenko", secret: "Tmp-Pass-1" }] }),
      );
    renderPage();
    fireEvent.click(await screen.findByRole("tab", { name: "Працівники" }));
    await upload(await xlsx(workersSchema, ["Іваненко П.", "ivanenko"]));
    await screen.findByText("Буде створено");

    fireEvent.click(screen.getByRole("button", { name: "Імпортувати" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Tmp-Pass-1")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Завантажити паролі" })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Закрити" }));
    await waitFor(() => expect(screen.queryByText("Tmp-Pass-1")).toBeNull());
  });

  it("локації: координати за адресою визначає браузер і додає до рядків", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => [{ lat: "50.1", lon: "30.2" }],
    });
    dataProvider.postJson.mockResolvedValue(result());
    renderPage();
    fireEvent.click(await screen.findByRole("tab", { name: "Локації" }));

    await upload(await xlsx(locationsSchema, ["Склад А", "Київ, Хрещатик 1"]));

    await screen.findByText("Буде створено");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toContain("nominatim.openstreetmap.org/search");
    expect(dataProvider.postJson.mock.calls[0][1].rows[0].cells).toMatchObject({
      address: "Київ, Хрещатик 1",
      latitude: "50.1",
      longitude: "30.2",
    });
    expect(screen.queryByTestId("not-located")).toBeNull();
    fetchSpy.mockRestore();
  });

  it("локації: для адреси без результату показано, які рядки без координат", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => [] });
    dataProvider.postJson.mockResolvedValue(
      result({ created: 0, errors: [{ row: 3, column: "latitude", message: "Координати не визначено." }] }),
    );
    renderPage();
    fireEvent.click(await screen.findByRole("tab", { name: "Локації" }));

    await upload(await xlsx(locationsSchema, ["Склад Б", "Невідомо де"]));

    expect(await screen.findByTestId("not-located")).toHaveTextContent("3");
    expect(screen.getByTestId("not-located")).toHaveTextContent("Невідомо де");
    fetchSpy.mockRestore();
  });

  it("режим «лише коректні рядки»: помилки не блокують імпорт, пропущені рядки видно у звіті", async () => {
    const bad = { row: 4, column: "toolType", message: "Типу «x» немає в довіднику." };
    dataProvider.postJson
      .mockResolvedValueOnce(result({ created: 1, errors: [bad] })) // перевірка без режиму
      .mockResolvedValueOnce(result({ created: 1, errors: [bad] })) // перевірка з режимом
      .mockResolvedValueOnce(result({ applied: true, created: 1, errors: [bad] }));
    renderPage();
    await screen.findByRole("tab", { name: "Інструменти" });
    await upload(await xlsx(toolsSchema, ["дриль", "доступний"]));
    await screen.findByText("Буде створено");
    expect(screen.getByRole("button", { name: "Імпортувати" })).toBeDisabled();

    fireEvent.click(screen.getByRole("switch", { name: "Імпортувати лише коректні рядки" }));
    await waitFor(() => expect(dataProvider.postJson).toHaveBeenCalledTimes(2));
    expect(dataProvider.postJson.mock.calls[1][1].skipInvalid).toBe(true);
    await waitFor(() => expect(screen.getByRole("button", { name: "Імпортувати" })).toBeEnabled());

    fireEvent.click(screen.getByRole("button", { name: "Імпортувати" }));

    expect(await screen.findByText(/Не імпортовано рядків: 1/)).toBeInTheDocument();
    expect(dataProvider.postJson.mock.calls[2][1].skipInvalid).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Завантажити звіт про пропущені рядки" }));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob)));
  });
});
