import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getResource = vi.fn();
const sendJson = vi.fn();
const notify = vi.fn();
vi.mock("react-admin", () => ({
  useDataProvider: () => ({ getResource, sendJson }),
  useNotify: () => notify,
}));

import { PhotoCompare } from "./PhotoCompare";
import { defaultPair, photoMoments } from "./photoMoments";

const link = (n, extra) => ({
  assignmentId: `a${n}`,
  userId: `u${n}`,
  userName: `Працівник ${n}`,
  takenAt: `2026-12-0${n}T08:00:00Z`,
  returnedAt: `2026-12-0${n}T17:00:00Z`,
  takePhotoSessionId: `t${n}`,
  returnPhotoSessionId: `r${n}`,
  ...extra,
});
const details = {
  report: { id: "d1", assignmentId: "a2", photoSessionId: "r2", occurredAt: "2026-12-02T17:00:00Z" },
  chain: [link(2), link(1)],
};

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PhotoCompare details={details} />
    </QueryClientProvider>,
  );

describe("до й після", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getResource.mockImplementation((path) =>
      Promise.resolve(path.endsWith("comparisons") ? [] : [{ fileName: "1.jpg", content: "AAAA" }]),
    );
  });

  it("бере знімки саме цієї видачі, а список — за часом і без повторів", () => {
    expect(defaultPair(details)).toEqual({ before: "t2", after: "r2" });
    expect(photoMoments(details).map((m) => m.id)).toEqual(["t1", "r1", "t2", "r2"]);
  });

  it("ШІ працює лише за кнопкою і показує підказку з упевненістю", async () => {
    sendJson.mockResolvedValue({
      ok: true,
      data: {
        beforeSessionId: "t2",
        afterSessionId: "r2",
        comparable: true,
        findings: [{ uk: "Тріщина біля патрона", en: "Crack near the chuck", confidence: 0.87 }],
      },
    });
    show();

    expect(await screen.findByAltText("Після")).toBeInTheDocument();
    expect(sendJson).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Знайти нові пошкодження/ }));

    expect(await screen.findByText(/Тріщина біля патрона \(упевненість 87 %\)/)).toBeInTheDocument();
    expect(sendJson).toHaveBeenCalledWith("POST", "damage-reports/d1/comparisons", {
      beforeSessionId: "t2",
      afterSessionId: "r2",
    });
    expect(screen.queryByRole("button", { name: /Знайти нові/ })).toBeNull();
  });

  it("відмову пояснює, кнопка лишається", async () => {
    sendJson.mockResolvedValue({ ok: false, message: "Денний ліміт перевірок ШІ вичерпано." });
    show();

    await screen.findByAltText("Після");
    fireEvent.click(screen.getByRole("button", { name: /Знайти нові/ }));

    expect(await screen.findByRole("button", { name: /Знайти нові/ })).toBeEnabled();
    expect(notify).toHaveBeenCalledWith("Денний ліміт перевірок ШІ вичерпано.", { type: "error" });
  });
});
