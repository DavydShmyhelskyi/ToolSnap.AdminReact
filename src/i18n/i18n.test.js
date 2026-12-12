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

  it("параметри в перекладах ті самі", () => {
    for (const key of Object.keys(uk)) expect([key, placeholders(en[key])]).toEqual([key, placeholders(uk[key])]);
  });

  it("кожен код відмови сервера має текст обома мовами", () => {
    expect(errorCodes.length).toBeGreaterThan(300);
    for (const code of errorCodes) {
      expect([code, Boolean(uk[`error.${code}`]), Boolean(en[`error.${code}`])]).toEqual([code, true, true]);
    }
  });

  it("відсутній ключ не ламає екран, а код помилки перекладається", () => {
    expect(tr("нема.такого")).toBe("нема.такого");
    expect(errorText(JSON.stringify({ code: "unknown_code", message: "Текст сервера" }))).toBe("Текст сервера");
    expect(errorText("звичайний текст")).toBe("звичайний текст");
  });
});
