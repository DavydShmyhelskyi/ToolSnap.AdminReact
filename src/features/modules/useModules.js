import { useDataProvider, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { isAppDeveloper } from "../../utils/roles";

export const MODULES = {
  workTime: "work_time",
  workReport: "work_report",
  toolRental: "tool_rental",
};

export const MODULE_INFO = {
  [MODULES.workTime]: {
    title: "Робочий час",
    description: "Працівники починають і закінчують зміну в застосунку; у панелі — табель і виправлення часу.",
  },
  [MODULES.workReport]: {
    title: "Фотозвіт про роботу",
    description: "Працівники надсилають фото й опис виконаної роботи на об'єкті; адміністрація переглядає й приймає звіти.",
  },
  [MODULES.toolRental]: {
    title: "Оренда інструменту",
    description: "Компанія здає свій інструмент клієнтам: оренда, застава, нарахування за добу.",
  },
};

export const MODULES_QUERY_KEY = ["company-modules"];

// Увімкнені модулі компанії. Поки список не прийшов, модулів немає — меню
// просто не показує їхніх пунктів.
export const useModules = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const query = useQuery({
    queryKey: MODULES_QUERY_KEY,
    queryFn: () => dataProvider.getResource("modules"),
    // Розробнику застосунку модулі компаній недоступні (сервер — 403).
    enabled: Boolean(permissions) && !isAppDeveloper(permissions),
    staleTime: 60_000,
  });

  const list = query.data ?? [];
  const enabled = new Set(list.filter((m) => m.enabled).map((m) => m.module));
  return { list, isEnabled: (module) => enabled.has(module), query };
};
