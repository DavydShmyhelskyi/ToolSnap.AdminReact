import { configure, render, screen, within } from "@testing-library/react";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { AdminContext, ResourceContextProvider } from "react-admin";
import { beforeAll, describe, expect, it, vi } from "vitest";
import dataProvider from "../../admin/dataProvider";
import { ukrainianMessages } from "../../i18n/ukrainianMessages";
import { PhotoForDetectionList } from "../photoForDetections/PhotoForDetectionList";
import { PhotoSessionList } from "./PhotoSessionList";

const session = (id, actionTypeId, extra) => ({
  id,
  actionTypeId,
  latitude: 50,
  longitude: 30,
  createdAt: "2026-12-12T10:00:00Z",
  ...extra,
});
const SERVER = {
  "action-types": [
    { id: "a-take", title: "take" },
    { id: "a-return", title: "return" },
  ],
  "photo-sessions": [
    session("11111111-aaaa-bbbb-cccc-000000000001", "a-take", { userId: "u1", toolId: "t1" }),
    session("22222222-aaaa-bbbb-cccc-000000000002", "a-return", { userId: "u1", vehicleId: "v1" }),
  ],
  "photos-for-detection": [
    {
      id: "p1",
      photoSessionId: "11111111-aaaa-bbbb-cccc-000000000001",
      originalName: "p.jpg",
      uploadDate: "2026-12-12T10:00:00Z",
    },
  ],
  users: [{ id: "u1", fullName: "Андрій Мельник" }],
  tools: [{ id: "t1", serialNumber: "SN-1", nickname: "Синій" }],
  vehicles: [{ id: "v1", plateNumber: "AA 1111 AA" }],
};

const show = (resource, page) =>
  render(
    <AdminContext
      dataProvider={dataProvider}
      i18nProvider={polyglotI18nProvider(() => ukrainianMessages, "uk")}
    >
      <ResourceContextProvider value={resource}>{page}</ResourceContextProvider>
    </AdminContext>,
  );

// Список, а за ним підписи за посиланнями: у повному наборі під навантаженням секунди бракує.
configure({ asyncUtilTimeout: 5000 });

describe("Сесії зйомки та фото", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", (url) => {
      const path = String(url)
        .split("?")[0]
        .replace(/^.*\/api\//, "");
      return Promise.resolve(new Response(JSON.stringify(SERVER[path] ?? []), { status: 200 }));
    });
  });

  it("дія, працівник і предмет — словами; службові take/return не показуються", async () => {
    show("photo-sessions", <PhotoSessionList />);

    expect(await screen.findByText("Взяття")).toBeInTheDocument();
    expect(await screen.findByText("Повернення")).toBeInTheDocument();
    expect(await screen.findByText("Синій · SN-1")).toBeInTheDocument();
    expect(await screen.findByText("AA 1111 AA")).toBeInTheDocument();
    expect(await screen.findAllByText("Андрій Мельник")).toHaveLength(2);
    const table = screen.getByRole("table");
    expect(table.textContent).not.toMatch(/\b(take|return)\b/);
    // Ідентифікатор — лише короткий, дрібним текстом.
    expect(within(table).getByText("11111111")).toBeInTheDocument();
    expect(table.textContent).not.toContain("11111111-aaaa");
  });

  it("фото показує сесію, працівника й інструмент замість ідентифікатора", async () => {
    show("photos-for-detection", <PhotoForDetectionList />);

    expect(await screen.findByText("Взяття")).toBeInTheDocument();
    expect(await screen.findByText("Андрій Мельник")).toBeInTheDocument();
    expect(await screen.findByText("Синій · SN-1")).toBeInTheDocument();
    expect(screen.getByRole("table").textContent).not.toContain("11111111-aaaa");
  });
});
