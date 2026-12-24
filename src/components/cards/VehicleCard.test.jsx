import { render } from "@testing-library/react";
import { AdminContext, testDataProvider } from "react-admin";
import { afterEach, expect, it, vi } from "vitest";

const asked = vi.fn(() => ({}));
vi.mock("../../hooks/useAssetAnalytics", () => ({
  formatDays: () => "",
  useVehicleAnalytics: (id) => asked(id),
}));
vi.mock("../AuthImage", () => ({ AuthImage: () => null }));
vi.mock("react-admin", async (original) => ({
  ...(await original()),
  useGetList: () => ({ data: [] }),
  useRecordContext: () => ({ id: "v1", plateNumber: "AA1111AA" }),
  useTranslate: () => (key) => key,
  useCreatePath: () => () => "/",
}));

import { VehicleCard } from "./VehicleCard";

afterEach(() => vi.unstubAllGlobals());

it("картка поза екраном не питає показників: інакше сторінка з 50 карток слала б сотню запитів", () => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  render(
    <AdminContext dataProvider={testDataProvider({ getMany: async () => ({ data: [] }) })}>
      <VehicleCard />
    </AdminContext>,
  );
  expect(asked).toHaveBeenLastCalledWith(undefined);
});
