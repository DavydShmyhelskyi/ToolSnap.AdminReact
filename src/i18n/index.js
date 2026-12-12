// Переклад панелі: вбудовані словники uk/en, поверх них — переклади з бази (GET translations/{мова}).
// Типова й запасна мова — українська. Зміна мови перезавантажує сторінку, тому рядки,
// обчислені під час імпорту модулів, теж беруться потрібною мовою.
import uk from "./uk.json";
import en from "./en.json";

export const LANGUAGES = [
  { code: "uk", name: "Українська" },
  { code: "en", name: "English" },
];

const DICTIONARIES = { uk, en };

const read = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const currentLanguage = () => (DICTIONARIES[read("language")] ? read("language") : "uk");

const cached = () => {
  try {
    return JSON.parse(read(`translations.${currentLanguage()}`)) ?? { entries: {} };
  } catch {
    return { entries: {} };
  }
};

let overrides = cached();

const format = (text, params) =>
  params ? text.replace(/%\{(\w+)\}/g, (match, name) => params[name] ?? "") : text;

export const tr = (key, params) =>
  format(overrides.entries[key] ?? DICTIONARIES[currentLanguage()][key] ?? uk[key] ?? key, params);

// Системні записи довідників перекладаються за ідентифікатором; записи компаній — як введені.
export const dictName = (id, title) => overrides.entries[`dict.${id}`] ?? title;

// Сторони фото сервер називає ключами: перекладаємо їх тут.
const translateParams = (params) =>
  params?.list
    ? { ...params, list: params.list.split(", ").map((side) => tr(`errorSide.${side}`)).join(", ") }
    : params;

// Текст відмови, що вже є в даних (рядок імпорту, дія з телефона): той самий переклад за кодом.
export const serverText = (row, text) =>
  row?.code ? errorText(JSON.stringify({ code: row.code, params: row.params, message: text })) : text;

// Відмова сервера: { code, params, message }. Відомий код перекладаємо, інакше — текст сервера.
export const errorText = (body) => {
  try {
    const error = JSON.parse(body);
    if (!error?.code) return body;
    const key = `error.${error.code}`;
    const known = overrides.entries[key] ?? DICTIONARIES[currentLanguage()][key];
    return known ? format(known, translateParams(error.params)) : (error.message ?? body);
  } catch {
    return body;
  }
};

export const dateLocale = () => (currentLanguage() === "en" ? "en-GB" : "uk-UA");

export const setLanguage = (language) => {
  window.localStorage.setItem("language", language);
  window.location.reload();
};

// Словник із бази: незмінений сервер не пересилає (304).
export const refreshDictionary = async (apiUrl) => {
  const language = currentLanguage();
  try {
    const stored = cached();
    const response = await fetch(`${apiUrl}/translations/${language}`, {
      headers: stored.version ? { "If-None-Match": `"${stored.version}"` } : {},
    });
    if (response.status !== 200) return;
    const { version, entries } = await response.json();
    overrides = { version, entries };
    window.localStorage.setItem(`translations.${language}`, JSON.stringify(overrides));
  } catch {
    // Без зв'язку лишається кешований або вбудований словник.
  }
};
