// Сервер відмовив — сторінка каже про це й дає спробувати ще раз, а не показує порожнечу чи «нічого немає».
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdminContext, Datagrid, List, TextField } from "react-admin";
import { describe, expect, it, vi } from "vitest";
import { DamageReportsPage } from "../features/damage/DamageReportsPage";
import { CompanyPage } from "../features/settings/CompanyPage";
import { EditPolicyPage } from "../features/settings/EditPolicyPage";
import { ContoursPage } from "../features/contours/ContoursPage";
import { RequestsPage } from "../features/developer/RequestsPage";
import { DeveloperCompaniesPage } from "../features/developer/DeveloperCompaniesPage";
import { DeveloperAccessPage } from "../features/developer/DeveloperAccessPage";
import { TranslationsPage } from "../features/translations/TranslationsPage";
import { AttentionRow } from "../features/attention/Overview";
import { CardGrid } from "../components/cards/CardGrid";
import { NarrowCards } from "../components/NarrowCards";
import { buildTheme } from "../theme/theme";
import { createQueryClient } from "../admin/queryClient";
import { SyncProblemsPage } from "../pages/sync/SyncProblemsPage";

const show = (page, getResource, more) => {
  const fail = getResource;
  const dataProvider = new Proxy(
    { getResource, getChunk: getResource, ...more },
    { get: (target, key) => target[key] ?? fail },
  );
  const authProvider = {
    checkAuth: async () => {},
    checkError: async () => {},
    getPermissions: async () => "owner",
    getIdentity: async () => ({ id: 1 }),
  };
  return render(
    <AdminContext dataProvider={dataProvider} authProvider={authProvider} theme={buildTheme()}>
      {page}
    </AdminContext>,
  );
};
const refuse = () => vi.fn(() => Promise.reject(new Error("Збій сервера")));

describe("відмова сервера", () => {
  it.each([
    ["Репорти", <DamageReportsPage key="p" />],
    ["Компанія", <CompanyPage key="p" />],
    ["Термін редагування", <EditPolicyPage key="p" />],
    ["Контури", <ContoursPage key="p" />],
    ["Запити", <RequestsPage key="p" />],
    ["Компанії розробника", <DeveloperCompaniesPage key="p" />],
    ["Доступ розробника", <DeveloperAccessPage key="p" />],
    ["Переклади", <TranslationsPage key="p" />],
    ["Дії з телефонів", <SyncProblemsPage key="p" />],
  ])("%s", async (_name, page) => {
    const getResource = refuse();
    show(page, getResource);

    const alert = (await screen.findAllByRole("alert", {}, { timeout: 15_000 })).find((node) =>
      node.textContent.includes("Збій сервера"),
    );
    expect(alert).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/немає|не оплачено/i);
    const before = getResource.mock.calls.length;
    fireEvent.click(screen.getAllByRole("button", { name: "Спробувати ще раз" })[0]);
    await waitFor(() => expect(getResource.mock.calls.length).toBeGreaterThan(before));
  });

  it.each([
    [
      "таблиця",
      <Datagrid key="l">
        <TextField source="n" />
      </Datagrid>,
    ],
    ["картки", <CardGrid key="l" />],
    ["телефон", <NarrowCards key="l" />],
  ])("список (%s): відмова з повтором, а не «записів немає»", async (_name, content) => {
    const getList = refuse();
    show(<List resource="brands">{content}</List>, getList, { getList });

    expect(
      await screen.findByText("Збій сервера", { selector: ".MuiAlert-message *, .MuiAlert-message" }),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/немає|не знайдено/i);
    const before = getList.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Спробувати ще раз" }));
    await waitFor(() => expect(getList.mock.calls.length).toBeGreaterThan(before));
  });

  it("відмову за правами не повторюємо, а збій сервера — двічі", () => {
    const { retry } = createQueryClient().getDefaultOptions().queries;
    expect(retry(0, { httpStatus: 403 })).toBe(false);
    expect([retry(0, { httpStatus: 500 }), retry(1, new Error()), retry(2, new Error())]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("«Потребує уваги»: коли розділ не відповів, не кажемо, що нічого не чекає", async () => {
    show(<AttentionRow />, refuse());

    expect(await screen.findByText("Не все вдалося завантажити.")).toBeInTheDocument();
    expect(screen.queryByText("Нічого не чекає на вас.")).toBeNull();
  });
});
