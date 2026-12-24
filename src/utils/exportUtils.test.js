import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { buildXLSX, convertToCSV, loadPdfMake, readVisibleTable } from "./exportUtils";

// Другорядні колонки на вузькому екрані приховані стилями, але експорт має їх містити.
describe("Експорт таблиці", () => {
  it("бере й приховану колонку, з тим самим написанням підпису; службові пропускає", () => {
    document.body.innerHTML = `<table><thead><tr>
      <th style="text-transform: uppercase">Номер</th><th style="display: none">Тип</th><th><span data-export="skip">Дії</span></th>
    </tr></thead><tbody><tr><td>1</td><td>дриль</td><td><button></button></td></tr></tbody></table>`;

    expect(readVisibleTable().headers).toEqual(["Номер", "Тип"]);
  });

  it("дата, показана без секунд, в експорт іде повною", () => {
    document.body.innerHTML = `<table><thead><tr><th>Коли</th></tr></thead><tbody><tr>
      <td><span data-export-value="12.12.2026, 18:37:04">12.12.2026, 18:37</span></td></tr></tbody></table>`;

    expect(readVisibleTable().rows).toEqual([["12.12.2026, 18:37:04"]]);
  });

  it("розгорнуті подробиці рядка у файл не йдуть, ім'я — без ініціалів значка", () => {
    document.body.innerHTML = `<table><thead><tr><th>ПІБ</th><th>Сума</th></tr></thead><tbody>
      <tr><td>ІП<span data-export-value="Іван Петренко">Іван Петренко</span></td><td>5</td></tr>
      <tr><td colspan="2">подробиці</td></tr></tbody></table>`;

    expect(readVisibleTable().rows).toEqual([["Іван Петренко", ""]]);
  });

  it("CSV: текст, схожий на формулу, лишається текстом, а телефони й від'ємні числа — без змін", () => {
    const csv = convertToCSV({
      headers: ["Ім'я"],
      rows: [["=HYPERLINK(1)"], ["@cmd"], ["-1+cmd|x"], ["+38 (050) 123-45-67"], ["-12,5"]],
    });

    expect(csv.split("\n").slice(1)).toEqual([
      `"'=HYPERLINK(1)"`,
      `"'@cmd"`,
      `"'-1+cmd|x"`,
      '"+38 (050) 123-45-67"',
      '"-12,5"',
    ]);
  });

  it("файл Excel відкривається: ті самі значення, закріплена шапка, дозволена назва аркуша", async () => {
    const buffer = await buildXLSX(
      {
        headers: ["Номер", "Модель"],
        rows: [
          ["BSH-1", "Bosch GBH 180"],
          ["=1+1", ""],
        ],
      },
      "Видачі: 12/2026 [усі] з дуже довгою назвою",
    );
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(buffer);
    const sheet = book.worksheets[0];

    expect(sheet.getRow(1).values.slice(1)).toEqual(["Номер", "Модель"]);
    expect(sheet.getRow(2).values.slice(1)).toEqual(["BSH-1", "Bosch GBH 180"]);
    // Текст, схожий на формулу, лишається текстом.
    expect(sheet.getCell("A3").value).toBe("=1+1");
    expect(sheet.views[0]).toMatchObject({ state: "frozen", ySplit: 1 });
    expect(sheet.name.length).toBeLessThanOrEqual(31);
  });

  it("PDF збирається зі своїми шрифтами, зокрема жирним і кирилицею", async () => {
    const pdfMake = await loadPdfMake();
    const buffer = await pdfMake
      .createPdf({ content: [{ text: "Видачі", bold: true }, "їжак ₴"] })
      .getBuffer();

    expect(new TextDecoder().decode(buffer.slice(0, 5))).toBe("%PDF-");
  });
});
