import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FileInput } from "./FileInput";

describe("Поле файлу", () => {
  it("кнопка видалення файлу має назву для скрінрідера", () => {
    render(<FileInput value={new File(["x"], "звіт.pdf")} onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Прибрати файл" })).toBeInTheDocument();
  });

  it("без файлу пропонує обрати його українською", () => {
    render(<FileInput onChange={vi.fn()} />);

    expect(screen.getByText("Обрати файл")).toBeInTheDocument();
  });
});
