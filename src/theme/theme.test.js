import { describe, expect, it } from "vitest";
import { ACCENTS, buildTheme } from "./theme";
import { hueOf } from "./tones";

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

  for (const accent of ACCENTS)
    it.each(["light", "dark"])(`${accent.label}: стани, графіки й «Потребує уваги», режим %s`, (mode) => {
      const { palette, components } = buildTheme({ mode, accent: accent.key });
      const { default: page, paper } = palette.background;
      // Рядок таблиці буває з підсвіткою.
      const row = blend(palette.primary.main, paper, mode === "dark" ? 0.14 : 0.07);
      const weak = [];
      const check = (name, color, background, least = AA) => {
        const value = contrast(color, background);
        if (value < least) weak.push(`${name}: ${value.toFixed(2)}`);
      };

      for (const state of ["success", "warning", "error", "info"]) {
        const tone = palette[state];
        check(`${state}: мітка`, tone.onSoft, tone.soft);
        check(`${state}: мітка під курсором`, tone.onSoft, tone.line);
        check(`${state}: текст на сторінці`, tone.main, page);
        check(`${state}: текст на картці`, tone.main, paper);
        check(`${state}: залита кнопка чи лічильник`, tone.contrastText, tone.main);
        if (mode === "dark") check(`${state}: світлий на рядку`, tone.light, row);
        const chip = components.MuiChip.variants.find((v) => v.props.color === state);
        expect(chip.style.backgroundColor).toBe(tone.soft);
      }
      check("видано", palette.series.takes, paper);
      check("повернуто", palette.series.returns, paper);
      // Дві серії різняться яскравістю, а не лише відтінком.
      check("видано проти повернуто", palette.series.takes, palette.series.returns, 1.4);
      expect(weak).toEqual([]);
    });

  it("колір стану зберігає значення з будь-яким акцентом", () => {
    const near = { success: [130, 162], warning: [26, 42], info: [192, 224] };
    for (const accent of ACCENTS)
      for (const mode of ["light", "dark"]) {
        const { palette } = buildTheme({ mode, accent: accent.key });
        for (const [state, [from, to]] of Object.entries(near)) {
          expect(hueOf(palette[state].main)).toBeGreaterThanOrEqual(from);
          expect(hueOf(palette[state].main)).toBeLessThanOrEqual(to);
        }
        // Червоний — по обидва боки від нуля.
        expect((hueOf(palette.error.main) + 30) % 360).toBeLessThanOrEqual(40);
      }
  });

  it("кольори справді залежать від акценту", () => {
    const [brand, violet] = ["brand", "violet"].map((accent) => buildTheme({ accent }).palette);
    expect(brand.series.takes).not.toBe(violet.series.takes);
    expect(brand.success.soft).not.toBe(violet.success.soft);
  });
});
