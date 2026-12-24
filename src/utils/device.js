const BROWSERS = [
  ["Edg/", "Edge"],
  ["OPR/", "Opera"],
  ["Firefox/", "Firefox"],
  ["Chrome/", "Chrome"],
  ["Safari/", "Safari"],
];
const SYSTEMS = [
  ["Windows", "Windows"],
  ["Android", "Android"],
  ["iPhone", "iPhone"],
  ["iPad", "iPad"],
  ["Mac OS", "macOS"],
  ["Linux", "Linux"],
];
const find = (list, text) => list.find(([mark]) => text.includes(mark))?.[1];

/** Вхід паролем зберігає повний підпис браузера: показуємо «Chrome, Windows». Назву телефона лишаємо як є. */
export const deviceLabel = (name) => {
  if (!name?.startsWith("Mozilla/")) return name;
  return [find(BROWSERS, name), find(SYSTEMS, name)].filter(Boolean).join(", ") || name;
};
