import { ListContextProvider, ResourceContextProvider, TextField } from "react-admin";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { NarrowCards } from "./NarrowCards";

it("на телефоні кожен запис — окрема картка зі своїми полями", () => {
  render(
    <MemoryRouter>
      <ResourceContextProvider value="tools">
        <ListContextProvider value={{ data: [{ id: 1, n: "BSH-1", who: "Іван" }, { id: 2, n: "BSH-2", who: "Олена" }], isPending: false }}>
          <NarrowCards title={<TextField source="n" />} actions={<button>дія</button>}><TextField source="who" /></NarrowCards>
        </ListContextProvider>
      </ResourceContextProvider>
    </MemoryRouter>
  );

  const cards = screen.getAllByRole("listitem");
  expect(cards).toHaveLength(2);
  expect(within(cards[1]).getByText("BSH-2")).toBeInTheDocument();
  expect(within(cards[1]).getByText("Олена")).toBeInTheDocument();
  expect(within(cards[1]).getByRole("button", { name: "дія" })).toBeInTheDocument();
});
