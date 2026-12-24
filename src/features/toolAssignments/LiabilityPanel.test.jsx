import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminContext, RecordContextProvider, testDataProvider } from "react-admin";
import { LiabilityPanel } from "./ToolAssignmentShow";

const debt = (id, toolAssignmentId, note) => ({
  id,
  toolAssignmentId,
  userId: "u1",
  priceAtAssignment: 1000,
  status: "Damaged",
  createdAt: "2026-01-10T10:00:00Z",
  note,
});

it("борг давньої видачі видно, хоч би скільки боргів було в компанії", async () => {
  const getResource = vi.fn(async (path) => {
    if (path !== "tool-valuations/liabilities/tool/t1") throw new Error(path);
    return [debt("l1", "a1", "тріснув корпус"), debt("l2", "a2", "чужа видача")];
  });
  // Загальний список обрізано на тисячі новіших записів, тож потрібного в ньому немає.
  const getList = vi.fn(async () => ({ data: [], total: 0 }));

  render(
    <AdminContext dataProvider={testDataProvider({ getResource, getList })}>
      <RecordContextProvider value={{ id: "a1", toolId: "t1" }}>
        <LiabilityPanel />
      </RecordContextProvider>
    </AdminContext>,
  );

  expect(await screen.findByText(/тріснув корпус/)).toBeTruthy();
  expect(screen.queryByText(/чужа видача/)).toBeNull();
});
