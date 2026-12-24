import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const lists = {};
const asked = {};
vi.mock("react-admin", () => ({
  useGetList: (resource, params) => {
    asked[resource] = params.filter;
    return { data: lists[resource] ?? [], isLoading: false };
  },
}));

import { useToolAnalytics, useVehicleAnalytics } from "./useAssetAnalytics";

describe("показники картки", () => {
  it("передачею вважає лише прийняту", () => {
    lists["tool-transfers"] = ["Pending", "Accepted", "Rejected", "Cancelled"].map((status) => ({
      toolId: "t1",
      status,
    }));
    expect(renderHook(() => useToolAnalytics("t1")).result.current.transferCount).toBe(1);
  });

  it("пробіг бере з підтверджених заправок і обслуговування, як сервер", () => {
    lists["fuel-logs"] = [
      { vehicleId: "v1", status: "Approved", usageAtEvent: 187_760 },
      { vehicleId: "v1", status: "Rejected", usageAtEvent: 1_879_600 },
      { vehicleId: "v1", status: "Pending", usageAtEvent: 187_960 },
    ];
    lists["vehicle-maintenance"] = [{ vehicleId: "v1", usageAtEvent: 180_000 }];
    expect(renderHook(() => useVehicleAnalytics("v1")).result.current.usage).toBe(187_760);
  });

  it("просить у сервера лише свої записи: список компанії обрізано межею", () => {
    renderHook(() => useVehicleAnalytics("v1"));
    expect(asked["fuel-logs"]).toEqual({ vehicleId: "v1" });
    expect(asked["vehicle-assignments"]).toEqual({ vehicleId: "v1" });
    renderHook(() => useToolAnalytics("t1"));
    expect(asked["tool-assignments"]).toEqual({ toolId: "t1" });
  });
});
