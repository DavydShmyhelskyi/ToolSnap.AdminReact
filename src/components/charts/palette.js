// Кольори графіків перевірено на розрізнення за дальтонізму й контраст із карткою в обох темах.
// Вони не залежать від акценту панелі: «видано» всюди помаранчеве, «повернуто» — бірюзове.
const SERIES = {
  light: { takes: "#c2410c", returns: "#0e7f9e" },
  dark: { takes: "#e8703a", returns: "#1b97ba" },
};

export const seriesColor = (theme, key) => SERIES[theme.palette.mode === "dark" ? "dark" : "light"][key];

// Кругла верхня межа осі без зайвого порожнього місця над стовпчиками.
export const niceMax = (value) => {
  if (!(value > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((n) => n * power >= value);
  return step * power;
};

// Тижні періоду; порожній тиждень лишається нулем, інакше вісь часу бреше.
export const byWeek = (days, from, to) => {
  const dayMs = 86_400_000;
  const start = Date.parse(`${from}T00:00:00Z`);
  const count = Math.max(1, Math.ceil((Date.parse(`${to}T00:00:00Z`) - start + dayMs) / (7 * dayMs)));
  const weeks = Array.from({ length: count }, (_, i) => ({
    key: new Date(start + i * 7 * dayMs).toISOString().slice(0, 10),
    takes: 0,
    returns: 0,
  }));
  for (const day of days ?? []) {
    const week = weeks[Math.floor((Date.parse(`${day.day}T00:00:00Z`) - start) / (7 * dayMs))];
    if (!week) continue;
    week.takes += day.takes;
    week.returns += day.returns;
  }
  return weeks;
};
