import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionDialog } from "./liabilityDialogs";
import { ACTIONS } from "./liabilityApi";

vi.mock("react-admin", () => ({
  useDataProvider: () => ({}),
  useNotify: () => () => {},
  useRefresh: () => () => {},
}));

// Ціна 1000, видано два роки тому: знос 20%.
const record = {
  id: "l1",
  priceAtAssignment: 1000,
  compensationAmount: null,
  assignedAt: new Date(Date.now() - 2 * 365 * 24 * 3600 * 1000).toISOString(),
};

const amount = () => screen.getByRole("spinbutton");

describe("рішення про борг", () => {
  it("сума порожня й обов'язкова; «повна ціна» за втрату враховує знос", () => {
    render(<ActionDialog action={ACTIONS.lost} record={record} onClose={() => {}} />);

    expect(amount().value).toBe("");
    expect(screen.getByRole("button", { name: "Підтвердити" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Повна ціна з урахуванням зносу" }));
    expect(amount().value).toBe("800");
  });

  it("за пошкодження кнопка ставить повну ціну", () => {
    render(<ActionDialog action={ACTIONS.damaged} record={record} onClose={() => {}} />);

    expect(amount().value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Повна ціна" }));
    expect(amount().value).toBe("1000");
  });
});
