import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminContext, RecordContextProvider, SimpleForm } from "react-admin";
import { ToolMarkInput, ToolStateField } from "./ToolState";

const DATA = {
  "tool-statuses": [
    { id: "free", title: "доступний" },
    { id: "used", title: "використовується" },
    { id: "lost", title: "втрачений" },
  ],
  "tool-assignments": [
    { id: "a1", toolId: "held", returnedAt: null },
    { id: "a2", toolId: "late", returnedAt: null, isOverdue: true },
    { id: "a3", toolId: "lostHeld", returnedAt: null },
    { id: "a4", toolId: "back", returnedAt: "2026-01-01" },
  ],
};
const provider = { getList: async (resource) => ({ data: DATA[resource], total: DATA[resource].length }) };
const show = (children) => render(<AdminContext dataProvider={provider}>{children}</AdminContext>);

describe("стан інструмента", () => {
  it.each([
    ["shelf", "free", "Вільний"],
    ["back", "used", "Вільний"], // застарілий статус нічого не означає
    ["held", "free", "Видано"],
    ["late", "used", "Прострочено"],
    ["lostHeld", "lost", "втрачений"], // позначка важливіша за видачу
  ])("%s зі статусом %s — «%s»", async (id, toolStatusId, label) => {
    show(<RecordContextProvider value={{ id, toolStatusId }}><ToolStateField /></RecordContextProvider>);
    expect(await screen.findByText(label)).toBeInTheDocument();
  });

  it("у формі немає «використовується», а старий запис читається як «без позначки»", async () => {
    show(<SimpleForm toolbar={false} record={{ id: 1, toolStatusId: "used" }}><ToolMarkInput /></SimpleForm>);
    expect(await screen.findByRole("combobox", { name: /Позначка/ })).toHaveTextContent("Без позначки");
    expect(screen.queryByText("використовується")).toBeNull();
  });
});
