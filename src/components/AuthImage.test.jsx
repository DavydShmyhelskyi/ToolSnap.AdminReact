import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const getResource = vi.fn();
const getBlob = vi.fn();
vi.mock("react-admin", () => ({ useDataProvider: () => ({ getResource, getBlob }) }));

import { AuthImage } from "./AuthImage";

const show = (children) =>
  render(<QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>);

it("три мініатюри однієї сесії тягнуть її фото одним запитом", async () => {
  getResource.mockResolvedValue([1, 2, 3].map((n) => ({ fileName: `${n}.png`, content: btoa(`photo${n}`) })));
  const loaded = vi.fn();

  show(
    [0, 1, 2].map((index) => (
      <AuthImage
        key={index}
        path="photos-for-detection/session/s1/files"
        mode="json"
        index={index}
        alt={`фото ${index}`}
        onLoaded={loaded}
      />
    )),
  );

  await waitFor(() =>
    expect(screen.getByAltText("фото 2")).toHaveAttribute("src", `data:image/png;base64,${btoa("photo3")}`),
  );
  expect(getResource).toHaveBeenCalledTimes(1);
  expect(loaded).toHaveBeenCalledWith(3);
});

it("порожня відповідь і відмова сервера показують підпис замість фото", async () => {
  getBlob.mockResolvedValueOnce(new Blob([])).mockRejectedValueOnce(new Error("500"));

  show([
    <AuthImage key="a" path="a" emptyLabel="без фото" />,
    <AuthImage key="b" path="b" emptyLabel="помилка" />,
  ]);

  expect(await screen.findByText("без фото")).toBeInTheDocument();
  expect(await screen.findByText("помилка")).toBeInTheDocument();
});

it("адреса фото з'явилася пізніше: спостереження за видимістю однаково починається", async () => {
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
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:1", revokeObjectURL: () => {} }));
  getBlob.mockResolvedValue(new Blob(["x"]));
  const client = new QueryClient();
  const page = (path) => (
    <QueryClientProvider client={client}>
      <AuthImage path={path} alt="фото техніки" />
    </QueryClientProvider>
  );

  const { rerender } = render(page(null));
  expect(reveal).toBeUndefined();
  rerender(page("vehicle-photos/1/file"));
  reveal();

  expect(await screen.findByAltText("фото техніки")).toBeInTheDocument();
  vi.unstubAllGlobals();
});
