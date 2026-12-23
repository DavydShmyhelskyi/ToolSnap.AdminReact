import { dateLocale } from "../i18n";
// Дата й час у підписах історії: короткий формат, українська локаль.
export const formatMoment = (value) =>
  value ? new Date(value).toLocaleString(dateLocale(), { dateStyle: "short", timeStyle: "short" }) : "—";

/** Значення для <input type="datetime-local">: місцевий час, а не UTC. */
export const toLocalInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
