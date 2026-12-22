import { useGetList } from "react-admin";

// Сервер не має ендпоінта «хто зараз тримає інструмент», тому визначаємо це
// з активної видачі: returnedAt === null. Список видач тягнеться один раз на
// рендер таблиці й кешується react-admin.
export const useActiveAssignment = (toolId) => {
  const { data, isLoading } = useGetList(
    "tool-assignments",
    { pagination: { page: 1, perPage: 1000 }, sort: { field: "takenAt", order: "DESC" } },
    { enabled: Boolean(toolId) }
  );

  const assignment = (data ?? []).find((a) => a.toolId === toolId && !a.returnedAt && !a.cancelledAt);
  return { assignment, isLoading };
};
