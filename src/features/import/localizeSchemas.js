import { currentLanguage, tr } from "../../i18n";

// Назви й підказки колонок сервер віддає українською: показуємо (і пишемо в шаблон) мовою панелі.
// Значення для вибору лишаються як у довідниках.
const translated = (key, fallback) => {
  const text = tr(key);
  return text === key ? fallback : text;
};

export const localizeSchemas = (data) =>
  currentLanguage() === "uk"
    ? data
    : {
        ...data,
        types: data.types.map((type) => ({
          ...type,
          title: translated(`import.${type.type}.title`, type.title),
          columns: type.columns.map((column) => ({
            ...column,
            title: translated(`import.${type.type}.${column.key}.title`, column.title),
            help: translated(`import.${type.type}.${column.key}.help`, column.help),
          })),
        })),
      };
