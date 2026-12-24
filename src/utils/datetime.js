import { dateLocale } from "../i18n";
const MOMENT = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };
/** Дата й час у тексті: той самий вигляд, що й у таблицях (22.12.2026, 19:35). */
export const formatMoment = (value) => (value ? new Date(value).toLocaleString(dateLocale(), MOMENT) : "—");

/** Сума з пробілами між тисячами: 8600 → «8 600 ₴». */
export const formatMoney = (value) => `${formatNumber(value)}\u00a0₴`;
export const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString(dateLocale(), { maximumFractionDigits: 2 });

/** Значення для <input type="datetime-local">: місцевий час, а не UTC. */
export const toLocalInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

/** Місцева дата «2026-12-25». За UTC після опівночі ще вчора: нічні зміни й звіти випали б із «сьогодні». */
export const localDay = (value = new Date()) => toLocalInput(value).slice(0, 10);
