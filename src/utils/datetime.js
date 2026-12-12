import { dateLocale } from "../i18n";
// Дата й час у підписах історії: короткий формат, українська локаль.
export const formatMoment = (value) =>
  value ? new Date(value).toLocaleString(dateLocale(), { dateStyle: "short", timeStyle: "short" }) : "—";
