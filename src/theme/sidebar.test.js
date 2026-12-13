import { describe, expect, it } from "vitest";
import theme from "./theme";

describe("бічне меню", () => {
  it("на широкому екрані не вище за вікно мінус шапку, інакше нижні пункти недоступні", () => {
    const root = theme.components.RaSidebar.styleOverrides.root;

    expect(root["@media (min-width:600px)"]["& .RaSidebar-fixed"].height).toBe("calc(100vh - 48px)");
  });
});

describe("ширина меню й вміст", () => {
  it("широка таблиця прокручується у своїй картці, а не розпирає сторінку", () => {
    const layout = theme.components.RaLayout.styleOverrides.root;

    expect(layout.minWidth).toBe(0);
    expect(layout["& .RaLayout-content"].minWidth).toBe(0);
    expect(theme.components.RaList.styleOverrides.root["& .RaList-content"].overflowX).toBe("auto");
  });
});
