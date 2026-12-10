// Узгодження з числом: 1 нове, 2–4 нові, 5 і більше нових (11–14 — «нових»).
const newWord = (count) => {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return "нове";
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "нові";
  return "нових";
};

// «Сповіщення: 3 нові» — підпис дзвіночка для скрінрідера й підказки (docs/ui-ux.md, В10).
export const bellLabel = (count) => (count > 0 ? `Сповіщення: ${count} ${newWord(count)}` : "Сповіщення: нових немає");
