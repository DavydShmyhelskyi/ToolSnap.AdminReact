// Переклад панелі: вбудовані словники uk/en, поверх них — переклади з бази (GET translations/{мова}).
// Типова й запасна мова — українська. Зміна мови перезавантажує сторінку, тому рядки,
// обчислені під час імпорту модулів, теж беруться потрібною мовою.

export const LANGUAGES = [
  { code: "uk", name: "Українська" },
  { code: "en", name: "English" },
];

// Збірка вантажить лише словник вибраної мови: набори ключів однакові (тест).
const BUILT_IN = { uk: () => import("./uk.json"), en: () => import("./en.json") };

const read = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const currentLanguage = () => (BUILT_IN[read("language")] ? read("language") : "uk");

const dictionary = (await BUILT_IN[currentLanguage()]()).default;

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

export const tr = (key, params) => format(overrides.entries[key] ?? dictionary[key] ?? key, params);

// Системні записи довідників перекладаються за ідентифікатором; записи компаній — як введені.
export const dictName = (id, title) => overrides.entries[`dict.${id}`] ?? title;

// Сторони фото сервер називає ключами: перекладаємо їх тут.
const translateParams = (params) =>
  params?.list
    ? {
        ...params,
        list: params.list
          .split(", ")
          .map((side) => tr(`errorSide.${side}`))
          .join(", "),
      }
    : params;

// Текст відмови, що вже є в даних (рядок імпорту, дія з телефона): той самий переклад за кодом.
export const serverText = (row, text) =>
  row?.code ? errorText(JSON.stringify({ code: row.code, params: row.params, message: text })) : text;

// Які поля й чому не прийнято; поля без назви для людини (службові) пропускаємо.
const fieldRefusals = (fields = []) =>
  fields
    .filter(({ field }) => `field.${field}` in dictionary)
    .map(({ field, rule, params = {} }) => {
      const only = rule === "range" && !(params.min && params.max) ? (params.min ? "_min" : "_max") : "";
      return tr(`fieldRule.${rule}${only}`, { ...params, field: tr(`field.${field}`) });
    })
    .join("; ");

// Відмова сервера: { code, params, message }. Відомий код перекладаємо, інакше — текст сервера.
export const errorText = (body) => {
  try {
    const error = JSON.parse(body);
    // Без коду — хоча б текст, а не сирий JSON.
    if (!error?.code) return typeof error?.message === "string" ? error.message : body;
    const key = `error.${error.code}`;
    const known = overrides.entries[key] ?? dictionary[key];
    if (error.code === "validation_failed") {
      const reasons = fieldRefusals(error.fields);
      if (reasons) return reasons;
    }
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
