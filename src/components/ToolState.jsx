import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  SelectInput,
  required,
  useDataProvider,
  useGetList,
  usePermissions,
  useRecordContext,
} from "react-admin";
import { developerCompany } from "../features/developer/company";
import { MODULES, useModules } from "../features/modules/useModules";
import { hasAccess } from "../utils/roles";
import { StatusChip } from "./StatusChips";
import { useActiveAssignment } from "./useActiveAssignment";
import { statusTone } from "./tableTokens";
import { tr } from "../i18n";

// Без позначки: «вільний» чи «видано» каже видача. «Використовується» лишилося в старих даних.
const AVAILABLE = "доступний";
const IN_USE = "використовується";

const PAGE = { pagination: { page: 1, perPage: 100 }, sort: { field: "title", order: "ASC" } };

const useStatuses = () => {
  const { data, isPending } = useGetList("tool-statuses", PAGE);
  return useMemo(() => {
    const rows = data ?? [];
    const raw = (row) => (row.canonicalTitle ?? row.title).toLowerCase();
    return {
      isPending,
      available: rows.find((row) => raw(row) === AVAILABLE)?.id,
      inUse: rows.find((row) => raw(row) === IN_USE)?.id,
      // Позначки, які ставить адміністратор.
      marks: rows.filter((row) => ![AVAILABLE, IN_USE].includes(raw(row))),
    };
  }, [data, isPending]);
};

// Відкриті оренди: той самий запит, що й на сторінці «Оренда», один на всю таблицю.
const useRented = (toolId) => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const { isEnabled } = useModules();
  const guest = developerCompany();
  const { data, isLoading } = useQuery({
    queryKey: ["rentals", "open"],
    queryFn: () => dataProvider.getResource("rentals?status=open"),
    enabled:
      isEnabled(MODULES.toolRental) &&
      hasAccess(permissions, "people") &&
      (!guest || Boolean(guest.permissions["work.rentals"])),
    staleTime: 60_000,
  });
  const rented = (data ?? []).some((rental) =>
    rental.items.some((item) => item.toolId === toolId && !item.returnedAt),
  );
  return { rented, isLoading };
};

// Один стан замість двох суперечливих: позначка адміністратора, а без неї — те, що кажуть видачі.
export const ToolStateField = (props) => {
  const record = useRecordContext(props);
  const { marks, isPending } = useStatuses();
  const { assignment, isLoading } = useActiveAssignment(record?.id);
  const { rented, isLoading: rentalsLoading } = useRented(record?.id);

  if (!record) return null;
  if (isPending || isLoading || rentalsLoading) return <StatusChip label="…" />;
  const mark = marks.find((row) => row.id === record.toolStatusId);
  if (mark) return <StatusChip label={mark.title} tone={statusTone(mark.canonicalTitle ?? mark.title)} />;
  if (rented) return <StatusChip label={tr("charts.state_rented")} tone="info" />;
  if (!assignment) return <StatusChip label={tr("ToolState.free")} tone="success" />;
  if (assignment.isOverdue) return <StatusChip label={tr("ToolHoldingFields.prostrocheno")} tone="error" />;
  return <StatusChip label={tr("ToolHoldingFields.vydano")} tone="info" />;
};

// Позначка у формі інструмента. «Видано» тут немає: його не ставлять руками.
export const ToolMarkInput = () => {
  const { marks, available, inUse, isPending } = useStatuses();
  if (isPending) return null;
  return (
    <SelectInput
      source="toolStatusId"
      label={tr("ToolState.mark")}
      helperText={tr("ToolState.mark_hint")}
      choices={[{ id: available, title: tr("ToolState.no_mark") }, ...marks]}
      optionText="title"
      defaultValue={available}
      format={(value) => (value === inUse ? available : (value ?? ""))}
      validate={[required()]}
      translateChoice={false}
      fullWidth
    />
  );
};

export const ToolMarkFilter = (props) => {
  const { marks } = useStatuses();
  return (
    <SelectInput
      {...props}
      source="toolStatusId"
      label={tr("ToolState.mark")}
      choices={marks}
      optionText="title"
      emptyText={tr("ToolState.any_mark")}
      translateChoice={false}
    />
  );
};
