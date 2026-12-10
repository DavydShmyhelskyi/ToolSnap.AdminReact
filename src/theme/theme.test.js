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
});
