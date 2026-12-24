import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const getBlob = vi.fn();
vi.mock("react-admin", () => ({ useDataProvider: () => ({ getBlob }), useRecordContext: () => null }));

import { Thumb } from "./Thumb";

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Thumb kind="vehicle" id="v1" />
    </QueryClientProvider>,
  );

afterEach(() => vi.unstubAllGlobals());

it("фото просить лише тоді, коли рядок став видимим; без фото лишається значок", async () => {
  let reveal;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        reveal = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  // 204 від сервера: фото немає.
  getBlob.mockResolvedValue(new Blob([]));

  const { container } = show();
  expect(getBlob).not.toHaveBeenCalled();
  reveal();

  await waitFor(() => expect(getBlob).toHaveBeenCalledWith("vehicle-photos/vehicle/v1/cover?thumb=true"));
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("svg")).not.toBeNull();
});
