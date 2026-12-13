import { render, screen } from "@testing-library/react";
import { AdminContext, RecordContextProvider, ResourceContextProvider, testDataProvider } from "react-admin";
import { describe, it, expect } from "vitest";
import { ukrainianMessages } from "../i18n/ukrainianMessages";
import { RowDeleteButton, RowEditButton } from "./RowButtons";

describe("кнопки рядка", () => {
  it("мають назву для скрінрідера", async () => {
    render(
      <AdminContext
        dataProvider={testDataProvider()}
        i18nProvider={{
          translate: (key) => key.split(".").reduce((node, part) => node?.[part], ukrainianMessages) ?? key,
          changeLocale: () => Promise.resolve(),
          getLocale: () => "uk",
        }}
      >
        <ResourceContextProvider value="locations">
          <RecordContextProvider value={{ id: "1" }}>
            <RowEditButton />
            <RowDeleteButton />
          </RecordContextProvider>
        </ResourceContextProvider>
      </AdminContext>,
    );
    expect(await screen.findByRole("link", { name: /^(edit|редагувати)$/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^(delete|видалити)$/i })).toBeTruthy();
  });
});
