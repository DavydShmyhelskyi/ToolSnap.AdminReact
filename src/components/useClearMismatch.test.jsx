import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdminContext, SimpleForm } from "react-admin";
import { useFormContext, useWatch } from "react-hook-form";
import { expect, it } from "vitest";
import { useClearMismatch } from "./useClearMismatch";

const Probe = () => {
  useClearMismatch("models", "modelId", ["toolTypeId", "brandId"]);
  const { setValue } = useFormContext();
  return (
    <>
      <output>{String(useWatch({ name: "modelId" }))}</output>
      <button type="button" onClick={() => setValue("toolTypeId", "saw")}>
        тип
      </button>
    </>
  );
};
const show = (record) =>
  render(
    <AdminContext
      dataProvider={{ getOne: async () => ({ data: { id: "m1", toolTypeId: "drill", brandId: "b1" } }) }}
    >
      <SimpleForm record={record} toolbar={false}>
        <Probe />
      </SimpleForm>
    </AdminContext>,
  );

it("модель іншого типу прибирається, коли тип змінили", async () => {
  show({ toolTypeId: "drill", brandId: "b1", modelId: "m1" });
  expect(screen.getByRole("status")).toHaveTextContent("m1");

  fireEvent.click(screen.getByText("тип"));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("null"));
});

it("поки моделі не вибрано, вибір типу нічого не ламає", () => {
  show({});
  expect(() => fireEvent.click(screen.getByText("тип"))).not.toThrow();
  expect(screen.getByRole("status")).toHaveTextContent("undefined");
});
