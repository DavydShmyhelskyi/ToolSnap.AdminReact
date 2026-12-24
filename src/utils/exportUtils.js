import { dateLocale, tr } from "../i18n";

// pdfmake зі шрифтами важить понад 2 МБ: вантажимо, лише коли людина просить PDF.
let pdfMakeReady = null;
export const loadPdfMake = () => {
  pdfMakeReady ??= Promise.all([import("pdfmake/build/pdfmake"), import("pdfmake/build/vfs_fonts.js")])
    .then(([make, fonts]) => {
      const pdfMake = make.default ?? make;
      const files = fonts.default ?? fonts;
      pdfMake.addVirtualFileSystem(files);
      return pdfMake;
    })
    .catch((error) => {
      // Невдале завантаження не запам'ятовуємо: наступна спроба почне знову.
      pdfMakeReady = null;
      throw error;
    });
  return pdfMakeReady;
};

/**
 * Знімає таблицю так, як її бачить користувач: підписи колонок і вже
 * підставлені значення (моделі, статуси, імена), а не сирі поля запису
 * з ідентифікаторами.
 *
 * Колонки без підпису — це службові стовпці (галочка вибору, кнопки дій),
 * їх до експорту не беремо.
 */
export const readVisibleTable = (root = document) => {
  const table =
    root.querySelector(".RaList-content table") ??
    root.querySelector(".RaDatagrid-table") ??
    root.querySelector("table");

  if (!table) return null;

  const headerCells = Array.from(table.querySelectorAll("thead th"));
  if (headerCells.length === 0) return null;

  const keptIndexes = [];
  const headers = [];

  headerCells.forEach((cell, index) => {
    // textContent, а не innerText: прихована на вузькому екрані колонка інакше мала б
    // підпис в іншому регістрі, ніж видимі (вони великими літерами лише візуально).
    const copy = cell.cloneNode(true);
    copy.querySelectorAll('[data-export="skip"]').forEach((hidden) => hidden.remove());
    const label = (copy.textContent ?? "").trim();
    if (!label) return;

    keptIndexes.push(index);
    headers.push(label);
  });

  if (headers.length === 0) return null;

  const lines = Array.from(table.querySelectorAll("tbody tr"))
    .map((row) => Array.from(row.querySelectorAll("td")))
    // Розгорнуті подробиці — одна широка клітинка, а не рядок таблиці.
    .filter((cells) => !cells.some((cell) => cell.colSpan > 1));
  const rows = lines.map((cells) => {
    return keptIndexes.map((index) => {
      // Коли на екрані значення скорочене (дати без секунд), в експорт іде повне.
      const full = cells[index]?.querySelector("[data-export-value]")?.getAttribute("data-export-value");
      return (full ?? cells[index]?.innerText ?? "").trim().replace(/\s+/g, " ");
    });
  });

  return { headers, rows };
};

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

// Текст, який Excel прочитав би як формулу (ім'я «=HYPERLINK(…)» може задати й працівник), лишаємо
// текстом. Числа й телефони починаються так само, але безпечні: їх не чіпаємо.
export const plainText = (value) => {
  const text = String(value ?? "");
  return /^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d\s.,()-]+$/.test(text) ? `'${text}` : text;
};

export const convertToCSV = ({ headers, rows }) => {
  const escape = (value) => `"${plainText(value).replace(/"/g, '""')}"`;

  return [headers.map(escape).join(","), ...rows.map((row) => row.map(escape).join(","))].join("\n");
};

/**
 * CSV із BOM: без нього Excel відкриває кирилицю як «кракозябри».
 */
export const downloadCSV = (table, filename = "export.csv") => {
  const csv = convertToCSV(table);
  triggerDownload(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8;" }), filename);
};

/**
 * Справжній .xlsx: колонки отримують ширину за найдовшим значенням, шапка закріплюється.
 * exceljs важкий, тож вантажиться лише тоді, коли натиснули «Excel».
 */
export const buildXLSX = async ({ headers, rows }, sheetName = tr("exportUtils.dani")) => {
  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  // Назва аркуша в Excel: до 31 символу й без службових знаків.
  const sheet = book.addWorksheet(sheetName.replace(/[*?:\\/[\]]/g, " ").slice(0, 31), {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.addRow(headers).font = { bold: true };
  sheet.addRows(rows);
  headers.forEach((header, index) => {
    const longest = rows.reduce(
      (max, row) => Math.max(max, String(row[index] ?? "").length),
      String(header).length,
    );
    sheet.getColumn(index + 1).width = Math.min(60, longest + 2);
  });

  return book.xlsx.writeBuffer();
};

export const downloadXLSX = async (table, filename = "export.xlsx", sheetName) => {
  const buffer = await buildXLSX(table, sheetName);
  triggerDownload(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    filename,
  );
};

export const downloadPDF = async (
  { headers, rows },
  filename = "export.pdf",
  title = tr("exportUtils.eksport_danykh"),
) => {
  const tableHeader = headers.map((label) => ({ text: label, style: "tableHeader" }));

  const tableBody = rows.map((row) =>
    row.map((value) => ({ text: String(value ?? ""), style: "tableCell" })),
  );

  const docDefinition = {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [15, 15, 15, 15],
    content: [
      { text: title, style: "title" },
      {
        text: tr("exportUtils.data_eksportu", { v1: new Date().toLocaleString(dateLocale()) }),
        style: "subtitle",
        margin: [0, 0, 0, 15],
      },
      {
        table: {
          headerRows: 1,
          widths: Array(headers.length).fill("*"),
          body: [tableHeader, ...tableBody],
        },
        style: "dataTable",
      },
    ],
    styles: {
      title: { fontSize: 18, bold: true, color: "black", margin: [0, 0, 0, 10] },
      subtitle: { fontSize: 11, color: "#333", margin: [0, 0, 0, 15] },
      tableHeader: {
        bold: true,
        color: "white",
        fillColor: "#4876ee",
        alignment: "left",
        fontSize: 10,
      },
      tableCell: { fontSize: 9, color: "black", alignment: "left" },
      dataTable: { margin: [0, 15, 0, 0] },
    },
    defaultStyle: { color: "black" },
  };

  const pdfMake = await loadPdfMake();
  await pdfMake.createPdf(docDefinition).download(filename);
};
