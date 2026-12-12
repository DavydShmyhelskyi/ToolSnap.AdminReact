// Робота з файлами .xlsx для імпорту: шаблон, читання, звіти. Усе в браузері, сервер
// отримує лише рядки. Пакет exceljs завантажується лише тоді, коли він потрібен.

const DATA_SHEET = "Дані";
const LISTS_SHEET = "Списки";
const HINTS_SHEET = "Підказки";
export const EXAMPLE_PREFIX = "Приклад: ";
// Скільки рядків під заголовком мають випадні списки, якщо ліміт сервера невідомий.
const DEFAULT_VALIDATED_ROWS = 2000;

const loadExcelJs = async () => (await import("exceljs")).default;

// Клітинка зі значенням, що виглядає як формула, у наших звітах лишається текстом.
export const safeText = (value) => {
  const text = String(value ?? "");
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
};

const headerTitle = (column) => (column.required ? `${column.title} *` : column.title);

const kindDescription = (column) =>
  ({
    text: "Текст",
    number: "Число",
    choice: "Значення зі списку",
    bool: "«так» або «ні»",
  })[column.kind] ?? "Текст";

const columnLetter = (index) => {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const rest = (n - 1) % 26;
    letters = String.fromCharCode(65 + rest) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
};

// Шаблон завжди будується з поточної схеми сервера, тож відповідає актуальним полям.
export const buildTemplate = async (schema, limits) => {
  const ExcelJS = await loadExcelJs();
  const workbook = new ExcelJS.Workbook();
  const data = workbook.addWorksheet(DATA_SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
  const lists = workbook.addWorksheet(LISTS_SHEET, { state: "hidden" });
  const hints = workbook.addWorksheet(HINTS_SHEET);
  // Рядки з даними починаються з третього: списки потрібні рівно на стільки, скільки приймає сервер.
  const lastRow = (limits?.maxRows ?? DEFAULT_VALIDATED_ROWS) + 2;

  data.getRow(1).values = schema.columns.map(headerTitle);
  data.getRow(1).eachCell((cell, number) => {
    const required = schema.columns[number - 1].required;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: required ? "FFC2410C" : "FF475569" },
    };
    cell.alignment = { vertical: "middle", wrapText: true };
  });
  data.getRow(1).height = 24;

  // Один рядок-приклад: сірий курсив, у першій колонці з позначкою «Приклад:»; імпорт його пропускає.
  const example = data.getRow(2);
  example.values = schema.columns.map((column, index) =>
    index === 0 ? `${EXAMPLE_PREFIX}${column.example}` : column.example
  );
  example.font = { italic: true, color: { argb: "FF94A3B8" } };

  schema.columns.forEach((column, index) => {
    data.getColumn(index + 1).width = Math.max(18, Math.min(40, headerTitle(column).length + 8));
    if (column.kind === "text") {
      // Текстовий формат: Excel не перетворює «0501…» чи «1-2» на число чи дату.
      for (let row = 3; row <= lastRow; row += 1) data.getCell(row, index + 1).numFmt = "@";
    }

    let formulae = null;
    if (column.kind === "choice" && column.choices?.length) {
      column.choices.forEach((choice, i) => {
        lists.getCell(i + 1, index + 1).value = choice;
      });
      formulae = [`'${LISTS_SHEET}'!$${columnLetter(index)}$1:$${columnLetter(index)}$${column.choices.length}`];
    } else if (column.kind === "bool") {
      formulae = ['"так,ні"'];
    }

    if (formulae) {
      for (let row = 3; row <= lastRow; row += 1) {
        data.getCell(row, index + 1).dataValidation = {
          type: "list",
          allowBlank: true,
          formulae,
          showErrorMessage: true,
          // Де можна вписати своє значення, Excel лише попереджає.
          errorStyle: column.allowNew ? "warning" : "stop",
          errorTitle: column.title,
          error: column.allowNew
            ? "Такого значення немає в списку: воно додасться в довідник."
            : "Оберіть значення зі списку.",
        };
      }
    }
  });

  hints.addRow([schema.title]).font = { bold: true, size: 14 };
  hints.addRow([]);
  hints.addRow(["Колонка", "Обов'язкова", "Формат", "Приклад", "Підказка"]).font = { bold: true };
  schema.columns.forEach((column) => {
    hints.addRow([
      column.title,
      column.required ? "так" : "ні",
      kindDescription(column),
      column.example,
      column.help,
    ]);
  });
  hints.addRow([]);
  hints.addRow([
    `Ключ для пошуку наявних записів: «${schema.columns.find((c) => c.key === schema.keyColumn)?.title ?? schema.keyColumn}».`,
  ]);
  hints.addRow([
    "Рядок із позначкою «Приклад:» у першій колонці буде пропущено; заповнюйте дані з третього рядка.",
  ]);
  if (limits) {
    hints.addRow([`Не більше ${limits.maxRows} рядків; файл не більший за ${limits.maxFileMegabytes} МБ; лише формат .xlsx.`]);
  }
  hints.addRow(["Клітинка не може починатися з «=», «+», «-» чи «@». Фото через Excel не імпортуються."]);
  [24, 14, 24, 28, 70].forEach((width, i) => {
    hints.getColumn(i + 1).width = width;
  });

  return workbook.xlsx.writeBuffer();
};

// Перевірки файлу до читання: формат, розмір, ознаки макросів.
export const checkFile = async (file, limits) => {
  const name = (file.name ?? "").toLowerCase();
  if (!name.endsWith(".xlsx")) {
    return "Потрібен файл у форматі .xlsx. Файли з макросами (.xlsm), .xls та CSV не приймаються.";
  }
  if (file.size > limits.maxFileMegabytes * 1024 * 1024) {
    return `Файл більший за ${limits.maxFileMegabytes} МБ.`;
  }
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  // .xlsx — це zip: починається з «PK».
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    return "Файл не схожий на книгу Excel (.xlsx).";
  }
  // У книзі з макросами всередині лежить vbaProject.bin.
  const text = new TextDecoder("latin1").decode(bytes);
  if (text.includes("vbaProject")) return "У файлі є макроси: такі файли не приймаються.";
  return null;
};

export const sha256Hex = async (buffer) => {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const normalizeHeader = (text) =>
  String(text ?? "")
    .replace(/\*/g, "")
    .trim()
    .toLowerCase();

// Читає книгу в рядки { row, cells } за схемою. Помилки файлу (не рядків) повертає окремо.
export const readWorkbook = async (buffer, schema, limits) => {
  const ExcelJS = await loadExcelJs();
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch {
    return { problem: "Не вдалося прочитати файл. Збережіть його як книгу Excel (.xlsx) і спробуйте знову." };
  }

  const sheet = workbook.getWorksheet(DATA_SHEET) ?? workbook.worksheets[0];
  if (!sheet) return { problem: "У файлі немає жодного аркуша." };

  const byHeader = new Map();
  schema.columns.forEach((column) => {
    byHeader.set(normalizeHeader(column.title), column);
    byHeader.set(normalizeHeader(column.key), column);
  });

  const columns = new Map();
  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell, number) => {
    const column = byHeader.get(normalizeHeader(cell.text));
    if (column && !columns.has(number)) columns.set(number, column);
  });

  const missing = schema.columns.filter(
    (column) => column.required && ![...columns.values()].includes(column)
  );
  if (missing.length) {
    return {
      problem: `У файлі немає обов'язкових колонок: ${missing.map((c) => `«${c.title}»`).join(", ")}. Скористайтесь шаблоном.`,
    };
  }

  const rows = [];
  const cellErrors = [];
  const firstColumn = schema.columns[0];
  for (let number = 2; number <= sheet.rowCount; number += 1) {
    const row = sheet.getRow(number);
    const cells = {};
    let any = false;
    columns.forEach((column, index) => {
      const cell = row.getCell(index);
      if (cell.formula || cell.sharedFormula || cell.value?.formula) {
        cellErrors.push({ row: number, column: column.key, message: "Клітинка містить формулу: вставте значення." });
        any = true;
        return;
      }
      const text = String(cell.text ?? "").trim();
      cells[column.key] = text === "" ? null : text;
      if (text !== "") any = true;
    });
    if (!any) continue;
    // Рядок-приклад із шаблону пропускаємо.
    if (String(cells[firstColumn.key] ?? "").startsWith(EXAMPLE_PREFIX.trim())) continue;
    rows.push({ row: number, cells });
  }

  if (rows.length === 0 && cellErrors.length === 0) {
    return { problem: "У файлі немає рядків з даними (заповнюйте з третього рядка)." };
  }
  if (rows.length > limits.maxRows) {
    return { problem: `У файлі ${rows.length} рядків, а можна не більше ${limits.maxRows}. Розділіть його на кілька.` };
  }
  return { rows, cellErrors };
};

const downloadableBuffer = async (build) => {
  const ExcelJS = await loadExcelJs();
  const workbook = new ExcelJS.Workbook();
  build(workbook);
  return workbook.xlsx.writeBuffer();
};

export const buildErrorReport = (schema, errors) =>
  downloadableBuffer((workbook) => {
    const sheet = workbook.addWorksheet("Помилки");
    sheet.addRow(["Рядок", "Колонка", "Що не так"]).font = { bold: true };
    errors.forEach((error) => {
      const column = schema.columns.find((c) => c.key === error.column);
      sheet.addRow([error.row, column?.title ?? "", safeText(error.message)]);
    });
    [10, 28, 90].forEach((width, i) => {
      sheet.getColumn(i + 1).width = width;
    });
  });

export const buildSecretsReport = (notes) =>
  downloadableBuffer((workbook) => {
    const sheet = workbook.addWorksheet("Паролі");
    sheet.addRow(["Логін", "Тимчасовий пароль"]).font = { bold: true };
    notes.forEach((note) => sheet.addRow([note.key, note.secret]));
    sheet.addRow([]);
    sheet.addRow(["Файл містить паролі: передайте їх працівникам і видаліть файл."]);
    [28, 28].forEach((width, i) => {
      sheet.getColumn(i + 1).width = width;
    });
  });

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const saveBuffer = (buffer, fileName) => {
  const url = URL.createObjectURL(new Blob([buffer], { type: XLSX_MIME }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
