import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { CoreAdminContext, useGetList, useGetOne, useUpdate } from "react-admin";
import { expect, it, vi } from "vitest";
import { createQueryClient } from "./queryClient";

const RAW = { id: "c1", title: "автовишка", usageUnit: "EngineHours" };

it("форма довідника отримує справжню назву, а не перекладену зі списку; після збереження список читається знову", async () => {
  const dataProvider = {
    getList: vi.fn(async () => ({ data: [{ ...RAW, title: "Aerial platform" }], total: 1 })),
    getOne: vi.fn(async () => ({ data: RAW })),
    update: vi.fn(async () => ({ data: RAW })),
  };
  const client = createQueryClient();
  const wrapper = ({ children }) => (
    <QueryClientProvider client={client}>
      <CoreAdminContext dataProvider={dataProvider} queryClient={client}>
        {children}
      </CoreAdminContext>
    </QueryClientProvider>
  );
  const list = renderHook(() => useGetList("vehicle-categories"), { wrapper });
  await waitFor(() => expect(list.result.current.data?.[0].title).toBe("Aerial platform"));

  const form = renderHook(
    () => ({ record: useGetOne("vehicle-categories", { id: "c1" }), update: useUpdate() }),
    { wrapper },
  );
  await waitFor(() => expect(form.result.current.record.data?.title).toBe("автовишка"));

  // Повторне відкриття списку — з пам'яті; збереження — привід прочитати його знову.
  renderHook(() => useGetList("vehicle-categories"), { wrapper });
  expect(dataProvider.getList).toHaveBeenCalledTimes(1);
  await act(() =>
    form.result.current.update[0](
      "vehicle-categories",
      { id: "c1", data: RAW, previousData: RAW },
      { mutationMode: "pessimistic", returnPromise: true },
    ),
  );
  await waitFor(() => expect(dataProvider.getList).toHaveBeenCalledTimes(2));
});
