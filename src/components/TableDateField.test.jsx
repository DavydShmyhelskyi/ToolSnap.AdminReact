import { render, screen } from "@testing-library/react";
import { RecordContextProvider } from "react-admin";
import { describe, expect, it } from "vitest";
import { TableDateField } from "./TableDateField";

describe("Дата в таблиці", () => {
  it("на екрані без секунд, для експорту — з ними; порожня — позначка", () => {
    render(
      <RecordContextProvider value={{ at: "2026-12-12T18:37:04Z" }}>
        <TableDateField source="at" />
        <TableDateField source="gone" emptyText="—" />
      </RecordContextProvider>,
    );

    const cell = document.querySelector("[data-export-value]");
    expect(cell.textContent).toMatch(/\d{2}\.\d{2}\.2026,? \d{2}:\d{2}$/);
    expect(cell.getAttribute("data-export-value")).toContain(":04");
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
