import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

const all = Array.from({ length: 120 }, (_, i) => ({ id: i }));
const getChunk = vi.fn(async (path, params, from, take) => ({
  rows: all.slice(from, from + take),
  total: all.length,
}));

vi.mock("react-admin", () => ({
  useDataProvider: () => ({ getChunk }),
  useListContext: () => ({}),
  useInfinitePaginationContext: () => ({}),
}));

import { LoadMore } from "./LoadMore";
import { useChunked } from "./useChunked";

const List = () => {
  const list = useChunked("test", "things", { status: "new" });
  return (
    <>
      <ul>
        {list.rows.map((r) => (
          <li key={r.id}>{r.id}</li>
        ))}
      </ul>
      <LoadMore {...list} />
    </>
  );
};

describe("список порціями", () => {
  it("вантажить по 50 з тими самими фільтрами, показує лічильник і зупиняється в кінці", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <List />
      </QueryClientProvider>,
    );

    await screen.findByText("Показано 50 з 120");
    fireEvent.click(screen.getByRole("button", { name: "Показати ще" }));
    await screen.findByText("Показано 100 з 120");
    fireEvent.click(screen.getByRole("button", { name: "Показати ще" }));
    await screen.findByText("Показано 120 з 120");

    expect(screen.getAllByRole("listitem")).toHaveLength(120);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Показати ще" })).toBeNull());
    expect(getChunk.mock.calls.map((c) => [c[1].status, c[2], c[3]])).toEqual([
      ["new", 0, 50],
      ["new", 50, 50],
      ["new", 100, 50],
    ]);
  });

  it("після відмови наступну порцію просить лише людина, а не сама сторінка знову й знову", async () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback) {
          this.callback = callback;
        }
        observe() {
          this.callback([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    const onMore = vi.fn();
    const { rerender } = render(<LoadMore shown={50} total={120} hasMore loading={false} onMore={onMore} />);
    expect(onMore).toHaveBeenCalledTimes(1);

    rerender(<LoadMore shown={50} total={120} hasMore loading onMore={onMore} />);
    rerender(<LoadMore shown={50} total={120} hasMore loading={false} isError onMore={onMore} />);
    expect(onMore).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Показати ще" })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
