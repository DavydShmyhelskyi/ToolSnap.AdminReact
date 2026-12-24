import { forwardRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const permissions = { value: "owner" };
const getResource = vi.fn();

vi.mock("react-admin", () => ({
  useGetList: () => ({ data: [], isLoading: false }),
  Title: () => null,
  useRecordContext: () => null,
  usePermissions: () => ({ permissions: permissions.value }),
  useDataProvider: () => ({ getResource }),
  Link: forwardRef(({ children, to }, ref) => (
    <a ref={ref} href={String(to)}>
      {children}
    </a>
  )),
}));

const enabledModules = new Set();
vi.mock("../features/modules/useModules", () => ({
  MODULES: { workTime: "work_time", workReport: "work_report", toolRental: "tool_rental" },
  useModules: () => ({ isEnabled: (module) => enabledModules.has(module) }),
}));
vi.mock("../features/attention/useAttention", () => ({
  useAttention: () => ({ allowed: false, items: [], counts: {} }),
}));

import { Dashboard } from "./Dashboard";

const company = {
  period: { from: "2026-11-10", to: "2026-12-10" },
  toolsTotal: 5,
  // Один із п'яти втрачено: він не вільний, хоч і не на руках.
  states: { free: 2, onHands: 2, rented: 0, service: 0, lost: 1, writtenOff: 0 },
  onHands: 2,
  overdue: 1,
  takes: 12,
  returns: 9,
  damagedReturns: 1,
  activeWorkers: 3,
  averageHoldHours: 4.5,
  debtCount: 1,
  debtAmount: 1500,
  perDay: [],
};

const events = [
  {
    assignmentId: "a1",
    kind: "damage",
    at: "2026-12-10T08:00:00Z",
    toolId: "t1",
    brand: "dewalt",
    model: "dewalt dcd778",
    toolType: "дриль",
    worker: "Олена Коваль",
    location: "Склад",
  },
];

const renderDashboard = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Dashboard />
    </QueryClientProvider>,
  );

const workerRow = {
  userId: "u1",
  fullName: "Олена Коваль",
  takes: 4,
  returns: 3,
  onHands: 1,
  overdue: 0,
  damagedReturns: 0,
  averageHoldHours: 1,
  debtCount: 0,
  debtAmount: 0,
  lastActionAt: null,
};

describe("Огляд", () => {
  beforeEach(() => {
    permissions.value = "owner";
    getResource.mockReset();
    window.localStorage.clear();
    enabledModules.clear();
    getResource.mockImplementation((path) =>
      Promise.resolve(
        path.startsWith("statistics/company")
          ? company
          : path.startsWith("statistics/events")
            ? events
            : path.startsWith("statistics/locations")
              ? [
                  {
                    locationId: "l1",
                    name: "Склад",
                    takes: 3,
                    returns: 2,
                    onHands: 1,
                    overdue: 0,
                    damagedReturns: 0,
                    averageHoldHours: 2,
                  },
                ]
              : path.startsWith("statistics/workers/")
                ? { worker: workerRow, perDay: [] }
                : path.startsWith("tool-valuations/inventory")
                  ? { totalValue: 12345, toolCount: 5 }
                  : path.startsWith("statistics/workers")
                    ? [
                        {
                          userId: "u1",
                          fullName: "Олена Коваль",
                          takes: 4,
                          returns: 3,
                          onHands: 1,
                          overdue: 0,
                          damagedReturns: 0,
                          averageHoldHours: 1,
                          debtCount: 0,
                          debtAmount: 0,
                          lastActionAt: null,
                        },
                      ]
                    : { totalVehicles: 2, assignedVehicles: 1 },
      ),
    );
  });

  it("має вкладки статистики й головні показники зверху", () => {
    renderDashboard();

    expect(screen.getByText("Інструментів")).toBeInTheDocument();
    for (const name of ["Автопарк", "Компанія", "Об'єкти", "Працівники"]) {
      expect(screen.getByRole("tab", { name })).toBeInTheDocument();
    }
  });

  it("вкладки модулів з'являються лише для ввімкнених, а вибір запам'ятовується", () => {
    enabledModules.add("tool_rental");

    renderDashboard();

    expect(screen.queryByRole("tab", { name: "Фотозвіти" })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Оренда" }));
    expect(screen.getByText("Відкриті оренди")).toBeInTheDocument();
    expect(window.localStorage.getItem("toolsnap.overviewTab")).toBe("rentals");
  });

  it("у вкладці «Компанія» не повторює плитки зверху", async () => {
    renderDashboard();

    fireEvent.click(screen.getByRole("tab", { name: "Компанія" }));

    expect(await screen.findByText("Видач за період")).toBeInTheDocument();
    expect(screen.queryByText("Інструментів")).toBeNull();
    expect(screen.queryByText("На руках зараз")).toBeNull();
    expect(getResource).toHaveBeenCalledWith(
      expect.stringMatching(/^statistics\/company\?from=\d{4}-\d{2}-\d{2}&to=/),
    );
  });

  it("показує об'єкти й картку працівника", async () => {
    renderDashboard();

    fireEvent.click(screen.getByRole("tab", { name: "Об'єкти" }));
    expect(await screen.findByText("Склад")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Працівники" }));
    fireEvent.click(await screen.findByText("Олена Коваль"));
    expect(await screen.findByText(/Середній час на руках/)).toBeInTheDocument();
  });

  it("бере числа інструменту зі зведень сервера, а не зі списків", async () => {
    renderDashboard();

    expect(await screen.findByText("Вільних: 2")).toBeInTheDocument();
    expect(await screen.findByText(/^12\s345\s₴$/)).toBeInTheDocument();
    expect(getResource).toHaveBeenCalledWith("statistics/company");
    expect(getResource).toHaveBeenCalledWith("tool-valuations/inventory");
  });

  it("«Головне» показує графіки й останні події з назвами для людей", async () => {
    renderDashboard();

    expect(screen.getByRole("tab", { name: "Головне", selected: true })).toBeInTheDocument();
    expect(await screen.findByText("DeWalt DCD778")).toBeInTheDocument();
    expect(screen.getByText(/повернув\(ла\) з пошкодженням/)).toBeInTheDocument();
    for (const name of ["Видачі й повернення", "Стан інструментів", "Витрати на пальне", "Найбільші борги"]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("помилку зведення автопарку показує як помилку, а не нулі «усе гаразд»", async () => {
    getResource.mockImplementation((path) =>
      path === "fleet-stats"
        ? Promise.reject(new Error("500"))
        : Promise.resolve(/workers|events/.test(path) ? [] : company),
    );

    renderDashboard();
    fireEvent.click(screen.getByRole("tab", { name: "Автопарк" }));

    expect(await screen.findAllByText("Не вдалося завантажити. Оновіть сторінку.")).toHaveLength(4);
    expect(screen.queryByText("Усі заправки підтверджено")).toBeNull();
    expect(screen.queryByText("Спливають у найближчі 30 днів")).toBeNull();
  });

  it("помилку зведення інструменту показує на плитках інструменту", async () => {
    getResource.mockImplementation((path) =>
      path === "statistics/company"
        ? Promise.reject(new Error("500"))
        : Promise.resolve(/workers|events/.test(path) ? [] : { totalValue: 0 }),
    );

    renderDashboard();

    // Три плитки й графік станів, який бере ті самі числа.
    expect(await screen.findAllByText("Не вдалося завантажити. Оновіть сторінку.")).toHaveLength(4);
    expect(screen.queryByText("Усе в межах терміну")).toBeNull();
  });

  it("працівнику вкладок статистики немає", () => {
    permissions.value = "worker";

    renderDashboard();

    expect(screen.getByRole("tab", { name: "Автопарк" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Компанія" })).toBeNull();
    expect(getResource).not.toHaveBeenCalledWith(expect.stringContaining("statistics"));
  });

  it("розробнику застосунку не показує даних компаній", () => {
    permissions.value = "appdeveloper";

    renderDashboard();

    expect(screen.getByRole("heading", { name: "Розробник застосунку" })).toBeInTheDocument();
    expect(screen.getByText("Перейти до ліміту розпізнавань")).toBeInTheDocument();
    expect(getResource).not.toHaveBeenCalled();
  });
});
