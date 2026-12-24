import { render, screen } from "@testing-library/react";
import { AdminContext, ResourceContextProvider } from "react-admin";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ mark: null }));
vi.mock("../../components/VehiclePlateSearch", async () => {
  const { useEffect } = await import("react");
  return {
    VehiclePlateSearch: ({ onSelect }) => {
      useEffect(() => onSelect({ id: "v1", plateNumber: "AA1111AA", mark: state.mark }), [onSelect]);
      return null;
    },
  };
});

import { VehicleAssignmentCreate } from "./VehicleAssignmentCreate";

const dataProvider = new Proxy({}, { get: () => () => Promise.resolve({ data: [], total: 0 }) });

const show = (mark) => {
  state.mark = mark;
  render(
    <MemoryRouter>
      <AdminContext dataProvider={dataProvider}>
        <ResourceContextProvider value="vehicle-assignments">
          <VehicleAssignmentCreate />
        </ResourceContextProvider>
      </AdminContext>
    </MemoryRouter>,
  );
};

describe("Закріплення техніки", () => {
  it.each([
    ["written_off", /Техніку списано: закріпити її не можна/],
    ["repair", /Техніка в ремонті/],
    ["service", /Техніка на ТО/],
  ])("попереджає про стан %s", async (mark, text) => {
    show(mark);
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it("про робочу не попереджає", async () => {
    show(null);
    expect(await screen.findByText("AA1111AA")).toBeInTheDocument();
    await new Promise((done) => setTimeout(done, 100));
    expect(screen.queryByText(/Техніка (в ремонті|на ТО)|списано/)).toBeNull();
  });
});
