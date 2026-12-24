import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const getResource = vi.fn();
vi.mock("react-admin", () => ({
  usePermissions: () => ({ permissions: "admin" }),
  useNotify: () => vi.fn(),
  useDataProvider: () => ({ getResource }),
}));

import { LabelsButton } from "./LabelsButton";

const show = (enabled) => {
  getResource.mockReset().mockResolvedValue([{ module: "tool_qr", enabled, experimental: true }]);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LabelsButton tool={{ id: "t1" }} />
    </QueryClientProvider>,
  );
};

describe("Друк QR-наліпок", () => {
  it("кнопка є, лише коли компанія ввімкнула QR", async () => {
    show(true);
    expect(await screen.findByRole("button")).toBeInTheDocument();
  });

  it("без QR кнопки немає", async () => {
    show(false);
    await waitFor(() => expect(getResource).toHaveBeenCalledWith("modules"));
    await new Promise((done) => setTimeout(done, 50));
    expect(screen.queryByRole("button")).toBeNull();
  });
});
