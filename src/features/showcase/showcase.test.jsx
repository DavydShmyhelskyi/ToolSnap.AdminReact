import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendJson = vi.fn();
const notify = vi.fn();
vi.mock("react-admin", () => ({
  Title: () => null,
  useDataProvider: () => ({ sendJson }),
  useNotify: () => notify,
}));

import { fetchWithRetry } from "../../admin/dataProvider";
import { tokenManager } from "../../utils/tokenManager";
import { ShowcaseBanner, ShowcasePage } from "./ShowcaseControls";
import { showcaseRole, showcaseUser } from "./showcase";
import authProvider from "../../admin/authProvider";

const users = [
  { id: "w1", fullName: "Андрій", role: "worker" },
  { id: "o1", fullName: "Олена", role: "owner" },
];
const assign = vi.fn();

describe("режим презентації", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    tokenManager.setAccessToken("a.b.c");
    tokenManager.setUserInfo({ id: "d1", role: "appdeveloper" });
    vi.stubGlobal("location", { ...window.location, assign });
  });
  afterEach(() => vi.unstubAllGlobals());

  const turnOn = async () => {
    sendJson.mockResolvedValue({ ok: true, data: { users } });
    render(<ShowcasePage />);
    fireEvent.click(screen.getByRole("switch"));
    await waitFor(() => expect(assign).toHaveBeenCalledWith("/"));
  };

  it("вмикається одним перемикачем і показує від імені власника компанії", async () => {
    await turnOn();

    expect(sendJson).toHaveBeenCalledWith("POST", "showcase", {});
    expect(showcaseUser()).toEqual({ id: "o1", name: "Олена", role: "owner" });
  });

  it("поки ввімкнено, кожен запит іде в презентацію, а після виходу — ні", async () => {
    await turnOn();
    const fetch = vi.fn().mockResolvedValue(new Response("[]"));
    vi.stubGlobal("fetch", fetch);

    await fetchWithRetry("/api/tools");
    expect(fetch.mock.calls[0][1].headers["X-Showcase-User"]).toBe("o1");

    render(<ShowcaseBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Вийти з режиму" }));
    await fetchWithRetry("/api/tools");
    expect(fetch.mock.calls[1][1].headers).not.toHaveProperty("X-Showcase-User");
  });

  it("меню й права — вигаданої людини, після виходу — розробника", async () => {
    expect(await authProvider.getPermissions()).toBe("appdeveloper");
    await turnOn();
    expect([showcaseRole(), await authProvider.getPermissions()]).toEqual(["owner", "owner"]);

    render(<ShowcaseBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Вийти з режиму" }));
    expect(await authProvider.getPermissions()).toBe("appdeveloper");
  });

  it.each(["owner", "admin", "worker"])("%s: запис зі старої версії не діє, смуги немає", async (role) => {
    await turnOn();
    tokenManager.setUserInfo({ id: "x1", role });
    const fetch = vi.fn().mockResolvedValue(new Response("[]"));
    vi.stubGlobal("fetch", fetch);

    await fetchWithRetry("/api/tools");
    expect(fetch.mock.calls[0][1].headers).not.toHaveProperty("X-Showcase-User");
    const { container } = render(<ShowcaseBanner />);
    expect(container).toBeEmptyDOMElement();
    expect(await authProvider.getPermissions()).toBe(role);
  });

  it("скидання питає підтвердження; завершений на сервері режим вимикається сам", async () => {
    await turnOn();
    render(<ShowcaseBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Скинути приклади" }));
    expect(sendJson).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getAllByRole("button", { name: "Скинути приклади", hidden: true }).at(-1));
    await waitFor(() => expect(sendJson).toHaveBeenLastCalledWith("POST", "showcase/reset", {}));

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: "showcase_ended" }), { status: 409 })),
    );
    await fetchWithRetry("/api/tools");
    expect(showcaseUser()).toBeNull();
  });

  it("вихід з облікового запису вимикає показ", async () => {
    await turnOn();
    tokenManager.clearTokens();
    expect(showcaseUser()).toBeNull();
  });
});
