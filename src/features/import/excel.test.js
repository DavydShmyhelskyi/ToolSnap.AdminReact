import { webcrypto } from "node:crypto";
import ExcelJS from "exceljs";
import { beforeAll, describe, expect, it } from "vitest";
import { EXAMPLE_PREFIX, buildTemplate, checkFile, readWorkbook, safeText, sha256Hex } from "./excel";
import { limits, toolsSchema } from "./testSchemas";

const loadBook = async (buffer) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  return workbook;
};

// Заповнює шаблон: перший рядок даних іде в третій рядок аркуша.
const filled = async (rows, edit) => {
  const workbook = await loadBook(await buildTemplate(toolsSchema, limits));
  const sheet = workbook.getWorksheet("Дані");
  rows.forEach((values, index) => (sheet.getRow(index + 3).values = values));
  edit?.(sheet);
  return workbook.xlsx.writeBuffer();
};

describe("шаблон імпорту", () => {
  beforeAll(() => {
    if (!globalThis.crypto?.subtle) globalThis.crypto = webcrypto;
  });

  it("має заголовки з позначкою обов'язкових, приклад і окремі аркуші", async () => {
    const book = await loadBook(await buildTemplate(toolsSchema, limits));

    const header = book.getWorksheet("Дані").getRow(1);
    expect(header.getCell(1).text).toBe("Тип *");
    expect(header.getCell(3).text).toBe("Серійний номер");
    expect(book.getWorksheet("Дані").getRow(2).getCell(1).text).toBe(`${EXAMPLE_PREFIX}Шуруповерт`);
    expect(book.getWorksheet("Списки").state).toBe("hidden");
    const hints = book.getWorksheet("Підказки");
    const texts = [];
    hints.eachRow((row) => texts.push(row.getCell(1).text));
    expect(texts).toEqual(expect.arrayContaining(["Тип", "Серійний номер", "Ціна придбання, ₴"]));
  });

  it("дає випадні списки з довідників і «так/ні», але не для вільного тексту", async () => {
    const book = await loadBook(await buildTemplate(toolsSchema, limits));
    const data = book.getWorksheet("Дані");

    const type = data.getCell("A3").dataValidation;
    expect(type.type).toBe("list");
    expect(type.formulae[0]).toContain("Списки");
    expect(book.getWorksheet("Списки").getCell("A1").value).toBe("дриль");
    expect(book.getWorksheet("Списки").getCell("B2").value).toBe("на ремонті");
    expect(data.getCell("E3").dataValidation.formulae[0]).toBe('"так,ні"');
    expect(data.getCell("C3").dataValidation?.type).toBeUndefined();
  });
});

describe("читання файлу", () => {
  it("читає рядки за заголовками й пропускає рядок-приклад", async () => {
    const buffer = await filled([
      ["шуруповерт", "доступний", "SN-7", "3 200,5", "так"],
      ["дриль", "на ремонті"],
    ]);

    const result = await readWorkbook(buffer, toolsSchema, limits);

    expect(result.rows.map((row) => row.row)).toEqual([3, 4]);
    expect(result.rows[0].cells).toMatchObject({
      toolType: "шуруповерт",
      status: "доступний",
      serialNumber: "SN-7",
      price: "3 200,5",
    });
    expect(result.rows[1].cells.serialNumber).toBeNull();
    expect(result.cellErrors).toEqual([]);
  });

  it("не пропускає формули: вони стають помилкою клітинки", async () => {
    const buffer = await filled([["шуруповерт", "доступний"]], (sheet) => {
      sheet.getCell("C3").value = { formula: "1+1", result: 2 };
    });

    const result = await readWorkbook(buffer, toolsSchema, limits);

    expect(result.cellErrors).toEqual([
      { row: 3, column: "serialNumber", message: expect.stringContaining("формулу") },
    ]);
  });

  it("повідомляє про відсутні обов'язкові колонки, порожній файл і перебір рядків", async () => {
    const missing = await loadBook(await buildTemplate(toolsSchema, limits));
    missing.getWorksheet("Дані").spliceColumns(2, 1);
    const empty = await filled([]);
    const many = await filled(Array.from({ length: 6 }, () => ["дриль", "доступний"]));

    expect((await readWorkbook(await missing.xlsx.writeBuffer(), toolsSchema, limits)).problem).toContain(
      "«Статус»",
    );
    expect((await readWorkbook(empty, toolsSchema, limits)).problem).toContain("немає рядків");
    expect((await readWorkbook(many, toolsSchema, limits)).problem).toContain("не більше 5");
    expect((await readWorkbook(new Uint8Array([1, 2, 3]).buffer, toolsSchema, limits)).problem).toContain(
      "Не вдалося прочитати",
    );
  });
});

describe("перевірка файлу", () => {
  const file = (bytes, name) => new File([bytes], name);

  it("приймає .xlsx і відхиляє макроси, інші формати, великі й порожні файли", async () => {
    const good = await buildTemplate(toolsSchema, limits);

    expect(await checkFile(file(good, "дані.xlsx"), limits)).toBeNull();
    expect(await checkFile(file(good, "дані.xlsm"), limits)).toContain(".xlsx");
    expect(await checkFile(file("a,b", "дані.csv"), limits)).toContain(".xlsx");
    expect(await checkFile(file(new Uint8Array(2 * 1024 * 1024), "big.xlsx"), limits)).toContain("більший");
    expect(await checkFile(file("не zip", "x.xlsx"), limits)).toContain("не схожий");
    const withMacro = new Uint8Array([0x50, 0x4b, 3, 4, ...new TextEncoder().encode("xl/vbaProject.bin")]);
    expect(await checkFile(file(withMacro, "x.xlsx"), limits)).toContain("макроси");
  });

  it("рахує SHA-256 файлу", async () => {
    const hash = await sha256Hex(new TextEncoder().encode("abc").buffer);

    expect(hash).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("екранує значення, схожі на формули", () => {
    expect(safeText("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(safeText("@x")).toBe("'@x");
    expect(safeText("звичайний")).toBe("звичайний");
  });
});
