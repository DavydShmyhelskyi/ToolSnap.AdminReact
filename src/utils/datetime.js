// Дата й час у підписах історії: короткий формат, українська локаль.
export const formatMoment = (value) =>
  value ? new Date(value).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" }) : "—";
