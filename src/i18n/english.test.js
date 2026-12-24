// Тексти, які легко загубити: стандартні рядки react-admin українською та
// англійські назви колонок імпорту й дій із телефонів.
import en from "ra-language-english";
import { describe, expect, it } from "vitest";
import { ukrainianMessages as uk } from "./ukrainianMessages";

// Інструменти налаштування react-admin у панелі не ввімкнені; «list» — лише параметр.
const UNUSED = /^ra\.(configurable\.|page\.list$)/;

const untranslated = (english, translated, prefix = "") =>
  Object.entries(english).flatMap(([key, value]) => {
    const path = prefix + key;
    if (typeof value === "object") return untranslated(value, translated?.[key] ?? {}, `${path}.`);
    const same = translated?.[key] === value && /[a-z]{3}/i.test(value);
    return !UNUSED.test(path) && (!translated?.[key] || same) ? [path] : [];
  });

describe("переклади панелі", () => {
  it("усі стандартні рядки react-admin мають український текст", () => {
    expect(untranslated(en, uk)).toEqual([]);
  });

  it("англійською колонки імпорту й дії з телефонів не лишаються українськими", async () => {
    window.localStorage.setItem("language", "en");
    const { localizeSchemas } = await import("../features/import/localizeSchemas");
    const { actionLabel } = await import("../pages/sync/actionLabel");

    const [type] = localizeSchemas({
      types: [
        { type: "tools", title: "Інструменти", columns: [{ key: "brand", title: "Бренд", help: "…" }] },
      ],
    }).types;

    expect([type.title, type.columns[0].title]).toEqual(["Tools", "Brand"]);
    expect(actionLabel({ type: "tool.take", summary: "Взяти інструмент: SN-1" })).toBe("Take a tool: SN-1");
    window.localStorage.removeItem("language");
  });
});
