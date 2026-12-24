import { describe, expect, it } from "vitest";
import { contractErrors } from "./apiContract";

describe("Звірка підробок з описом API", () => {
  it("приймає правильну й неповну відповідь", () => {
    expect(contractErrors("GET", "/tools", [{ id: "1", price: 10, nickname: null }])).toEqual([]);
    expect(contractErrors("GET", "/tools", [])).toEqual([]);
  });

  it("помічає зайве поле, не той тип, null і чужий маршрут", () => {
    expect(contractErrors("GET", "/tools", [{ colour: "red" }])).toEqual([
      "GET /tools[0].colour: такого поля в ToolDto немає",
    ]);
    expect(contractErrors("GET", "/tools", [{ price: "10" }])).toEqual([
      "GET /tools[0].price: string, а сервер дає number",
    ]);
    expect(contractErrors("GET", "/tools", [{ price: null }])).toEqual([
      "GET /tools[0].price: null, а сервер завжди дає number",
    ]);
    expect(contractErrors("GET", "/tools", {})).toEqual(["GET /tools: має бути масив"]);
    expect(contractErrors("GET", "/no-such-route", [])).toEqual([
      "GET /no-such-route: такого маршруту на сервері немає",
    ]);
  });

  it("точний маршрут важливіший за маршрут із параметром", () => {
    expect(contractErrors("GET", "/fuel-logs/pending", [])).toEqual([]);
  });
});
