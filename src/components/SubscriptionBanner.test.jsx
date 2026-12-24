import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const permissions = { value: "owner" };
const getResource = vi.fn();

vi.mock("react-admin", () => ({
  usePermissions: () => ({ permissions: permissions.value }),
  useDataProvider: () => ({ getResource }),
}));

import { SubscriptionBanner } from "./SubscriptionBanner";

const renderBanner = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SubscriptionBanner />
    </QueryClientProvider>,
  );

describe("Банер підписки", () => {
  beforeEach(() => {
    getResource.mockReset();
    getResource.mockResolvedValue({ state: "restricted" });
  });

  it("власнику компанії пропонує оплатити в застосунку", async () => {
    permissions.value = "owner";

    renderBanner();

    expect(await screen.findByText(/Оплатіть підписку в мобільному застосунку/)).toBeInTheDocument();
  });

  it("адміністратора не просить платити, а радить звернутися до власника компанії", async () => {
    permissions.value = "admin";

    renderBanner();

    expect(await screen.findByText(/зверніться до власника компанії/)).toBeInTheDocument();
    expect(screen.queryByText(/Оплатіть/)).toBeNull();
  });

  it("розробнику застосунку підписку не запитує й банера не показує", async () => {
    permissions.value = "appdeveloper";

    const { container } = renderBanner();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(getResource).not.toHaveBeenCalled();
    expect(container).toBeEmptyDOMElement();
  });
});
