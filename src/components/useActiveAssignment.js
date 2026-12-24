import { useMemo } from "react";
import { useGetList } from "react-admin";

// Незакриті видачі: їх небагато, на відміну від усієї історії, тож жодна не випаде за межу списку.
const OPEN = {
  pagination: { page: 1, perPage: 5000 },
  sort: { field: "takenAt", order: "DESC" },
  filter: { state: "issued" },
};

// Сервер не має ендпоінта «хто зараз тримає інструмент (техніку)»: визначаємо це з активної видачі.
// Список тягнеться один раз на таблицю й кешується react-admin.
export const useOpenAssignment = (resource, field, id) => {
  const { data, isLoading } = useGetList(resource, OPEN, { enabled: Boolean(id) });
  const assignment = useMemo(
    () => (data ?? []).find((a) => a[field] === id && !a.returnedAt && !a.cancelledAt),
    [data, field, id],
  );
  return { assignment, isLoading };
};

export const useActiveAssignment = (toolId) => useOpenAssignment("tool-assignments", "toolId", toolId);
