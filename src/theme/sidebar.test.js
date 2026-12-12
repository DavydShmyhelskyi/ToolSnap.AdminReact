import { describe, expect, it } from "vitest";
import theme from "./theme";

describe("бічне меню", () => {
  it("на широкому екрані не вище за вікно мінус шапку, інакше нижні пункти недоступні", () => {
    const root = theme.components.RaSidebar.styleOverrides.root;

    expect(root["@media (min-width:600px)"]["& .RaSidebar-fixed"].height).toBe("calc(100vh - 48px)");
  });
});
