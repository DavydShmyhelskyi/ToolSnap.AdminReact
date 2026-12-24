import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminContext, ReferenceInput, SimpleForm } from "react-admin";
import { DetectionSelect, SearchSelect, ToolSelect } from "./SearchSelect";
import { detectionLabel, toolChoiceLabel } from "./choiceLabels";

const DATA = {
  models: [
    { id: "m1", title: "bosch gbh 180" },
    { id: "m2", title: "makita hp488d" },
  ],
  "tool-types": [
    { id: "t1", title: "перфоратор" },
    { id: "t2", title: "дриль" },
  ],
  tools: [
    { id: "a", serialNumber: "BSH-1", modelId: "m1", toolTypeId: "t1" },
    { id: "b", serialNumber: "MKT-2", modelId: "m2", toolTypeId: "t2" },
  ],
  vehicles: [{ id: "v1", plateNumber: null, vin: "VIN77" }],
  "detected-tools": [
    { id: "d-1", toolTypeId: "t1", modelId: "m1", serialNumber: "BSH-1", confidence: 0.92 },
    { id: "d-2", toolTypeId: "t2", modelId: "m2", serialNumber: null, confidence: 0.5 },
  ],
};

const provider = {
  getList: vi.fn(async (resource) => ({ data: DATA[resource], total: DATA[resource].length })),
  getMany: vi.fn(async (resource, { ids }) => ({ data: DATA[resource].filter((x) => ids.includes(x.id)) })),
};

const show = (field, record) =>
  render(
    <AdminContext dataProvider={provider}>
      <SimpleForm record={record} toolbar={false}>
        {field}
      </SimpleForm>
    </AdminContext>,
  );

describe("вибір із пошуком", () => {
  it("інструмент показано з моделлю і знаходиться за нею", async () => {
    show(<ToolSelect label="Інструмент" />);
    const input = await screen.findByRole("combobox", { name: "Інструмент" });
    fireEvent.mouseDown(input);
    expect(await screen.findByText("BSH-1 · bosch gbh 180")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "hp488" } });
    await waitFor(() => expect(screen.queryByText("BSH-1 · bosch gbh 180")).toBeNull());
    expect(screen.getByText("MKT-2 · makita hp488d")).toBeInTheDocument();
  });

  it("розпізнавання — словами, і лише того типу, що вибраний інструмент", async () => {
    show(<DetectionSelect source="detectionId" label="Детекція" />, { id: 1, toolId: "a" });
    fireEvent.mouseDown(await screen.findByRole("combobox", { name: "Детекція" }));

    expect(await screen.findByText("перфоратор · bosch gbh 180 · BSH-1 · 92%")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText(/дриль/)).toBeNull());
    expect(screen.queryByText("d-1")).toBeNull();
  });

  it("техніка без номера не ламає список", async () => {
    show(
      <ReferenceInput source="vehicleId" reference="vehicles">
        <SearchSelect optionText="plateNumber" label="Техніка" />
      </ReferenceInput>,
    );
    fireEvent.mouseDown(await screen.findByRole("combobox", { name: "Техніка" }));
    expect(await screen.findByText("VIN77")).toBeInTheDocument();
  });

  it("підписи без моделі", () => {
    expect(toolChoiceLabel({ serialNumber: null }, new Map())).toBe("—");
    expect(detectionLabel({ typeText: "пила", confidence: 0 }, new Map(), new Map())).toBe("пила · 0%");
  });
});
