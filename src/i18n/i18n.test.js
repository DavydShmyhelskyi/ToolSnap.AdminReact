import { describe, expect, it } from "vitest";
import uk from "./uk.json";
import en from "./en.json";
import errorCodes from "./errorCodes.json";
import { errorText, tr } from "./index";

const placeholders = (text) => [...text.matchAll(/%\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("словники панелі", () => {
  it("набори ключів uk та en збігаються", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(uk).sort());
  });

  it("в обох словниках немає порожніх значень, а в англійському — кирилиці", () => {
    const blank = Object.entries({ ...uk })
      .filter(([key, value]) => !value && en[key])
      .map(([key]) => key);
    expect(blank).toEqual([]);
    // Кирилиця лишається лише в лапках: це значення, які імпорт приймає саме такими.
    const outsideQuotes = (value) => value.replace(/“[^”]*”|"[^"]*"/g, "");
    expect(Object.entries(en).filter(([, value]) => /[а-яіїєґ]/i.test(outsideQuotes(value)))).toEqual([]);
  });

  it("параметри в перекладах ті самі", () => {
    for (const key of Object.keys(uk))
      expect([key, placeholders(en[key])]).toEqual([key, placeholders(uk[key])]);
  });

  it("кожен код відмови сервера має текст обома мовами", () => {
    expect(errorCodes.length).toBeGreaterThan(300);
    for (const code of errorCodes) {
      expect([code, Boolean(uk[`error.${code}`]), Boolean(en[`error.${code}`])]).toEqual([code, true, true]);
    }
  });

  it("відсутній ключ не ламає екран, а код помилки перекладається", () => {
    expect(tr("нема.такого")).toBe("нема.такого");
    expect(errorText(JSON.stringify({ code: "unknown_code", message: "Текст сервера" }))).toBe(
      "Текст сервера",
    );
    expect(errorText("звичайний текст")).toBe("звичайний текст");
    expect(errorText(JSON.stringify({ message: "Без коду" }))).toBe("Без коду");
  });

  it("відмова через поля називає кожне поле й причину", () => {
    const refusal = (fields) =>
      errorText(JSON.stringify({ code: "validation_failed", message: "Invalid", fields }));
    expect(
      refusal([
        { field: "title", rule: "too_long", params: { max: "100" } },
        { field: "latitude", rule: "range", params: { min: "-90", max: "90" } },
        { field: "price", rule: "range", params: { min: "0" } },
        { field: "takenDetectedToolId", rule: "required", params: {} },
      ]),
    ).toBe("«Назва» — не більше 100 символів; «Широта» — від -90 до 90; «Ціна» — не менше 0");
    expect(refusal([{ field: "takenDetectedToolId", rule: "required", params: {} }])).toBe(
      "Перевірте введені дані.",
    );
    expect(refusal(undefined)).toBe("Перевірте введені дані.");
  });
});
