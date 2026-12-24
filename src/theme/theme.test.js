import { describe, expect, it } from "vitest";
import { ACCENTS, buildTheme } from "./theme";

// Контраст за WCAG 2.2: відносна яскравість кольорів #rrggbb.
const luminance = (hex) => {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const AA = 4.5;

// Напівпрозора підкладка мітки поверх непрозорого фону.
const blend = (color, over, opacity) =>
  "#" +
  [0, 2, 4]
    .map((i) => {
      const channel = (hex) => parseInt(hex.replace("#", "").slice(i, i + 2), 16);
      return Math.round(channel(color) * opacity + channel(over) * (1 - opacity))
        .toString(16)
        .padStart(2, "0");
    })
    .join("");

describe("Контраст теми (WCAG AA, 4,5:1)", () => {
  for (const accent of ACCENTS) {
    for (const mode of ["light", "dark"]) {
      const { palette } = buildTheme({ mode, accent: accent.key });
      const name = `${accent.label}, ${mode === "light" ? "світла" : "темна"}`;

      it(`${name}: текст на кнопках primary і secondary`, () => {
        expect(contrast(palette.primary.contrastText, palette.primary.main)).toBeGreaterThanOrEqual(AA);
        expect(contrast(palette.secondary.contrastText, palette.secondary.main)).toBeGreaterThanOrEqual(AA);
      });

      it(`${name}: акцентний текст на фоні сторінки й картки`, () => {
        for (const background of [palette.background.default, palette.background.paper]) {
          expect(contrast(palette.primary.main, background)).toBeGreaterThanOrEqual(AA);
          expect(contrast(palette.secondary.main, background)).toBeGreaterThanOrEqual(AA);
        }
      });
    }
  }

  it.each(["light", "dark"])("автозаповнене поле лишається кольору картки: режим %s", (mode) => {
    const { palette, components } = buildTheme({ mode });
    const [style] = Object.entries(components.MuiOutlinedInput.styleOverrides.input)
      .filter(([selector]) => selector.includes(":-webkit-autofill"))
      .map(([, value]) => value);
    expect(style.WebkitBoxShadow).toContain(palette.background.paper);
    expect(contrast(style.WebkitTextFillColor, palette.background.paper)).toBeGreaterThanOrEqual(AA);
  });

  it.each(["light", "dark"])("мітки станів, залиті мітки й підписи: режим %s", (mode) => {
    const { palette } = buildTheme({ mode });
    const dark = mode === "dark";
    const paper = palette.background.paper;
    // Найсвітліший і найтемніший фон рядка: сам папір і зебра з підсвіткою.
    const rows = [paper, blend(palette.primary.main, paper, dark ? 0.14 : 0.07)];
    for (const tone of ["success", "warning", "error", "info"]) {
      for (const row of rows) {
        const background = blend(palette[tone].main, row, dark ? 0.24 : 0.14);
        expect([tone, contrast(palette[tone][dark ? "light" : "dark"], background) >= AA]).toEqual([
          tone,
          true,
        ]);
      }
      expect([tone, "на папері", contrast(palette[tone][dark ? "light" : "main"], paper) >= AA]).toEqual([
        tone,
        "на папері",
        true,
      ]);
    }
    if (!dark) {
      for (const tone of ["warning", "error", "info"])
        expect([tone, contrast(palette[tone].contrastText, palette[tone].main) >= AA]).toEqual([tone, true]);
    }
  });
});
