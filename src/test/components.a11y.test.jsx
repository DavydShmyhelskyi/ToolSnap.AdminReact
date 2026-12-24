// Автоматична перевірка доступності (axe-core) ключових компонентів панелі.
// Запуск: `npm run test:a11y`. У CI порушення ламає збірку.
// Контраст у jsdom не рахується (немає справжнього рендерингу) — його перевіряє
// src/theme/theme.test.js за кольорами теми.
import { forwardRef, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-admin", () => ({
  Title: () => null,
  usePermissions: () => ({ permissions: "admin" }),
  useDataProvider: () => ({
    getResource: (path) => {
      if (path === "subscription") return Promise.resolve({ state: "restricted" });
      // «Огляд» тепер запитує ще й списки для рядка «Потребує уваги» та вкладок.
      const summary =
        path === "statistics/company" || path === "tool-valuations/inventory" || path === "fleet-stats";
      return Promise.resolve(summary ? { toolsTotal: 3, onHands: 1, overdue: 0, states: { free: 2 } } : []);
    },
  }),
  useTranslate: () => (key) => key,
  useGetList: () => ({ data: [], isLoading: false }),
  Link: forwardRef(({ children, to }, ref) => (
    <a ref={ref} href={to}>
      {children}
    </a>
  )),
}));

vi.mock("../components/AuthImage", () => ({
  AuthImage: ({ onLoaded }) => {
    useEffect(() => onLoaded?.(2), [onLoaded]);
    return <img alt="Фото події" />;
  },
}));

import { Dashboard } from "../admin/Dashboard";
import { FileInput } from "../components/FileInput";
import { SubscriptionBanner } from "../components/SubscriptionBanner";
import { TracePhotoPanel } from "../components/trace/AssetTrace";

const withQuery = (node) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {node}
  </QueryClientProvider>
);

// Порушення у вигляді «правило: опис (кількість місць)» — так їх легко прочитати в журналі CI.
const violations = async (root = document.body) => {
  const result = await axe.run(root, {
    rules: {
      "color-contrast": { enabled: false },
      // Окремий компонент не є цілою сторінкою з орієнтирами.
      region: { enabled: false },
    },
  });
  return result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
};

describe("Доступність компонентів (axe)", () => {
  it("поле файлу з обраним файлом", async () => {
    render(<FileInput value={new File(["x"], "звіт.pdf")} onChange={vi.fn()} />);
    expect(await violations()).toEqual([]);
  });

  it("банер підписки", async () => {
    render(withQuery(<SubscriptionBanner />));
    await screen.findByRole("alert");
    expect(await violations()).toEqual([]);
  });

  it("«Огляд»", async () => {
    render(withQuery(<Dashboard />));
    await screen.findByText("Вільних: 2");
    expect(await violations()).toEqual([]);
  });

  it("збільшене фото події", async () => {
    render(<TracePhotoPanel path="photos/1" />);
    fireEvent.click(screen.getAllByAltText("Фото події")[0].parentElement);
    await screen.findByRole("dialog");
    expect(await violations()).toEqual([]);
  });
});
