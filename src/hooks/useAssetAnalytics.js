import { useGetList } from "react-admin";
import { useNow } from "../utils/useNow";
import { tr } from "../i18n";

// Аналітика для карток і деталей: усе рахується з тих самих списків, які вже
// тягне таблиця (react-admin кешує однакові запити, тому додаткових звернень
// до сервера немає). Параметри запитів мусять збігатися з ToolHoldingFields /
// VehicleFields, інакше кеш не спільний.
const BIG_PAGE = { pagination: { page: 1, perPage: 5000 } };
const BY_TAKEN = { ...BIG_PAGE, sort: { field: "takenAt", order: "DESC" } };

const DAY = 1000 * 60 * 60 * 24;

const daysBetween = (from, to) => Math.max(0, Math.round((to - from) / DAY));

export const formatDays = (days) => {
  if (days === null || days === undefined) return "—";
  if (days === 0) return tr("useAssetAnalytics.menshe_dnia");
  return tr("useAssetAnalytics.dn", { days });
};

/**
 * Показники по інструменту: скільки разів видавався, час у роботі,
 * простій, поточна видача й прострочення. Передачі потрібні лише картці інструмента.
 */
export const useToolAnalytics = (toolId, { withTransfers = true } = {}) => {
  // Поточний час — через useNow (Date.now() у рендері порушує чистоту).
  const now = useNow();
  const { data: assignments, isLoading } = useGetList(
    "tool-assignments",
    { ...BY_TAKEN, filter: { toolId } },
    { enabled: Boolean(toolId) },
  );

  const { data: transfers } = useGetList("tool-transfers", BIG_PAGE, {
    enabled: withTransfers && Boolean(toolId),
  });

  // Скасована видача — не використання й не повернення.
  const mine = (assignments ?? []).filter((a) => a.toolId === toolId && !a.cancelledAt);
  const active = mine.find((a) => !a.returnedAt) ?? null;

  // Час у роботі: закриті видачі + поточна (якщо триває).
  const workedDays = mine.reduce((sum, a) => {
    const from = new Date(a.takenAt).getTime();
    const to = a.returnedAt ? new Date(a.returnedAt).getTime() : now;
    return sum + (to - from);
  }, 0);

  const lastReturn = mine
    .filter((a) => a.returnedAt)
    .map((a) => new Date(a.returnedAt).getTime())
    .sort((a, b) => b - a)[0];

  return {
    isLoading,
    assignments: mine,
    // Відхилена, скасована чи ще не прийнята передача інструмент нікому не передала.
    transferCount: (transfers ?? []).filter((t) => t.toolId === toolId && t.status === "Accepted").length,
    issueCount: mine.length,
    activeAssignment: active,
    isOverdue: Boolean(active?.isOverdue),
    workedDays: Math.round(workedDays / DAY),
    // Простій має сенс лише коли інструмент на складі.
    idleDays: active ? null : lastReturn ? daysBetween(lastReturn, now) : null,
    lastEventAt: active?.takenAt ?? (lastReturn ? new Date(lastReturn).toISOString() : null),
  };
};

/**
 * Показники по техніці: закріплення, напрацювання (пробіг/мотогодини
 * з заправок і ТО), ТО та витрати на пальне.
 */
export const useVehicleAnalytics = (vehicleId) => {
  const now = useNow();
  const { data: assignments, isLoading } = useGetList(
    "vehicle-assignments",
    { ...BY_TAKEN, filter: { vehicleId } },
    { enabled: Boolean(vehicleId) },
  );

  // Записи саме цієї техніки: серед усіх у компанії частина не вмістилася б, і сума була б меншою.
  const { data: fuelLogs } = useGetList(
    "fuel-logs",
    { ...BIG_PAGE, filter: { vehicleId } },
    { enabled: Boolean(vehicleId) },
  );
  const { data: maintenance } = useGetList("vehicle-maintenance", BIG_PAGE, {
    enabled: Boolean(vehicleId),
  });

  const mine = (assignments ?? []).filter((a) => a.vehicleId === vehicleId);
  const active = mine.find((a) => !a.returnedAt) ?? null;

  // Відхилений чи ще не підтверджений чек — не витрата (так само рахує «Огляд»).
  const myFuel = (fuelLogs ?? []).filter((f) => f.vehicleId === vehicleId);
  const approved = myFuel.filter((f) => f.status === "Approved");
  const myMaintenance = (maintenance ?? []).filter((m) => m.vehicleId === vehicleId);

  const workedDays = mine.reduce((sum, a) => {
    const from = new Date(a.takenAt).getTime();
    const to = a.returnedAt ? new Date(a.returnedAt).getTime() : now;
    return sum + (to - from);
  }, 0);

  // Напрацювання: найбільше значення odo/мотогодин з обох журналів. Заправки лише підтверджені,
  // як і на сервері: помилка в показнику відхиленого чека не має лишитися на картці.
  const usageValues = [...approved, ...myMaintenance]
    .map((row) => row.usageAtEvent)
    .filter((value) => typeof value === "number");

  const lastReturn = mine
    .filter((a) => a.returnedAt)
    .map((a) => new Date(a.returnedAt).getTime())
    .sort((a, b) => b - a)[0];

  return {
    isLoading,
    assignments: mine,
    fuelLogs: myFuel,
    maintenance: myMaintenance,
    assignmentCount: mine.length,
    activeAssignment: active,
    isOverdue: Boolean(active?.isOverdue),
    workedDays: Math.round(workedDays / DAY),
    idleDays: active ? null : lastReturn ? daysBetween(lastReturn, now) : null,
    usage: usageValues.length ? Math.max(...usageValues) : null,
    fuelLiters: approved.reduce((sum, f) => sum + (Number(f.liters) || 0), 0),
    fuelCost: approved.reduce((sum, f) => sum + (Number(f.amount) || 0), 0),
    maintenanceCount: myMaintenance.length,
    maintenanceCost: myMaintenance.reduce((sum, m) => sum + (Number(m.cost) || 0), 0),
    pendingFuelLogs: myFuel.filter((f) => f.status === "Pending").length,
  };
};
