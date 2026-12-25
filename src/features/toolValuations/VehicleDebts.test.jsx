import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdminContext, testDataProvider } from "react-admin";
import { expect, it, vi } from "vitest";
import { VehicleDebts } from "./VehicleDebts";

const debt = {
  id: "r1",
  vehicleId: "v1",
  responsibleUserId: "u1",
  payer: "worker",
  amount: 5000,
  paidAt: null,
  status: "closed",
  description: "подряпина",
  occurredAt: "2026-12-20T10:00:00Z",
};

it("борг за техніку видно, його суму змінюють, а сплачений зникає", async () => {
  let reports = [
    debt,
    { ...debt, id: "tool", vehicleId: null, toolId: "t1" },
    { ...debt, id: "old", paidAt: "2026-12-21" },
  ];
  const sendJson = vi.fn(async (_, __, body) => {
    reports = reports.map((r) =>
      r.id === "r1" ? { ...r, ...(body.paid ? { paidAt: "2026-12-25" } : body) } : r,
    );
    return { ok: true };
  });
  const dataProvider = {
    ...testDataProvider({
      getMany: async (resource) => ({
        data:
          resource === "vehicles"
            ? [{ id: "v1", plateNumber: "AA1111AA" }]
            : [{ id: "u1", fullName: "Іван" }],
      }),
    }),
    getResource: async () => reports,
    sendJson,
  };
  render(
    <AdminContext dataProvider={dataProvider}>
      <VehicleDebts />
    </AdminContext>,
  );
  await screen.findByText(/AA1111AA/);
  expect(screen.getAllByRole("button")).toHaveLength(2);

  fireEvent.click(screen.getAllByRole("button")[0]);
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "3000" } });
  fireEvent.click(screen.getAllByRole("button").at(-1));
  await waitFor(() => expect(sendJson).toHaveBeenCalledTimes(1));
  expect(sendJson).toHaveBeenLastCalledWith("PATCH", "damage-reports/r1/decide", {
    status: "closed",
    payer: "worker",
    amount: 3000,
  });

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getAllByRole("button")[1]);
  fireEvent.click(screen.getAllByRole("button").at(-1));
  await waitFor(() => expect(screen.queryByText(/AA1111AA/)).toBeNull());
});
