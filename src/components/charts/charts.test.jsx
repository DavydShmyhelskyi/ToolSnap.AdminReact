import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeProvider, createTheme } from "@mui/material";
import { ChartCard } from "./ChartCard";
import { ColumnChart } from "./ColumnChart";
import { byWeek, niceMax } from "./palette";

describe("графіки", () => {
  it("тижні йдуть підряд, порожні лишаються нулями, сума зберігається", () => {
    const weeks = byWeek(
      [
        { day: "2026-12-01", takes: 2, returns: 1 },
        { day: "2026-12-07", takes: 1, returns: 0 },
        { day: "2026-12-21", takes: 4, returns: 3 },
      ],
      "2026-12-01",
      "2026-12-21",
    );

    expect(weeks.map((w) => [w.key, w.takes, w.returns])).toEqual([
      ["2026-12-01", 3, 1],
      ["2026-12-08", 0, 0],
      ["2026-12-15", 4, 3],
    ]);
  });

  it("межа осі кругла й не нижча за найбільше число", () => {
    expect([0, 1, 7, 38, 41, 12_300].map(niceMax)).toEqual([1, 1, 8, 40, 50, 15_000]);
  });

  it("числа доступні без миші: підпис групи й таблиця", () => {
    render(
      <ThemeProvider theme={createTheme()}>
        <ChartCard title="Рух" columns={["Тиждень", "Видано"]} rows={[["1 груд.", 3]]}>
          <ColumnChart
            data={[{ tick: "1 груд.", label: "Тиждень від 1 груд.", values: { takes: 3 } }]}
            series={[{ key: "takes", label: "Видано" }]}
          />
        </ChartCard>
      </ThemeProvider>,
    );

    expect(screen.getByRole("listitem", { name: "Тиждень від 1 груд.: Видано 3" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Таблицею: Рух" }));
    expect(screen.getByRole("table", { name: "Рух" })).toHaveTextContent("3");
  });
});
