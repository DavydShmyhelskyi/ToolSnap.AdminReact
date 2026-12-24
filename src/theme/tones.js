// Кольори станів і графіків, узгоджені з вибраним акцентом. Значення лишається сталим: добре — зелене, увага —
// жовто-помаранчеве, погано — червоне, нейтральна інформація — синя. Акцент лише трохи зсуває відтінок, а
// контраст тексту завжди рахується, а не вгадується.

const AA = 4.5;

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export const hueOf = (hex) => {
  const [r, g, b] = toRgb(hex);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (!range) return 0;
  const sector = max === r ? ((g - b) / range) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return (sector * 60 + 360) % 360;
};

const saturationOf = (hex) => {
  const rgb = toRgb(hex);
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  return max === min ? 0 : ((max - min) / (1 - Math.abs(max + min - 1))) * 100;
};

const hsl = (h, s, l) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

// Найближчий до start відтінок, який на кожному з тл дає потрібний контраст.
const readable = (h, s, start, backgrounds, isDark, target = AA) => {
  for (let l = start; l >= 0 && l <= 100; l += isDark ? 1 : -1) {
    const color = hsl(h, s, l);
    if (backgrounds.every((background) => contrast(color, background) >= target)) return color;
  }
  return isDark ? "#ffffff" : "#000000";
};

// shift — найбільший зсув до акценту. У червоного й помаранчевого він менший, щоб вони не злилися.
const MEANING = {
  success: { hue: 146, shift: 14 },
  warning: { hue: 34, shift: 6 },
  error: { hue: 2, shift: 6 },
  info: { hue: 208, shift: 14 },
};

const towards = (hue, accent, limit) => {
  const way = ((accent - hue + 540) % 360) - 180;
  return (hue + Math.sign(way) * Math.min(Math.abs(way) * 0.25, limit) + 360) % 360;
};

/**
 * Палітра станів: main — на сторінці й картці, soft / onSoft / line — м'яка мітка: тло, текст і рамка.
 * surfaces — усі тла, на яких може стояти текст кольору main.
 */
export const stateTones = (accent, surfaces, isDark) =>
  Object.fromEntries(
    Object.entries(MEANING).map(([name, { hue, shift }]) => {
      const h = towards(hue, hueOf(accent), shift);
      const soft = isDark ? hsl(h, 32, 20) : hsl(h, 58, 92);
      // Рамка мітки; вона ж — тло мітки-посилання під курсором.
      const line = isDark ? hsl(h, 32, 30) : hsl(h, 42, 82);
      const main = isDark
        ? readable(h, 52, 64, surfaces, true)
        : readable(h, 55, 40, [...surfaces, "#ffffff"], false);
      return [
        name,
        {
          main,
          light: isDark ? readable(h, 55, 78, surfaces, true) : hsl(h, 50, 55),
          dark: isDark ? hsl(h, 50, 42) : readable(h, 58, 30, surfaces, false),
          contrastText: isDark ? "#0b1020" : "#ffffff",
          soft,
          onSoft: readable(h, isDark ? 62 : 60, isDark ? 76 : 32, [soft, line], isDark),
          line,
        },
      ];
    }),
  );

/**
 * Дві серії графіка: «видано» — акцент, «повернуто» — другий колір теми. Вони різняться ще й яскравістю, тож
 * лишаються різними за дальтонізму та в сірому друці.
 */
export const seriesTones = (accent, second, paper, isDark) => {
  const soften = (hex, l, target) =>
    readable(hueOf(hex), Math.min(saturationOf(hex), isDark ? 58 : 62), l, [paper], isDark, target);
  return isDark
    ? { takes: soften(accent, 50, 7.5), returns: soften(second, 30, AA) }
    : { takes: soften(accent, 50, 7), returns: soften(second, 60, AA) };
};
