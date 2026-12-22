import { useMemo } from "react";
import { SelectInput, required, useGetList, useRecordContext } from "react-admin";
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

// Один стан замість двох суперечливих: позначка адміністратора, а без неї — те, що кажуть видачі.
export const ToolStateField = (props) => {
  const record = useRecordContext(props);
  const { marks, isPending } = useStatuses();
  const { assignment, isLoading } = useActiveAssignment(record?.id);

  if (!record) return null;
  if (isPending || isLoading) return <StatusChip label="…" />;
  const mark = marks.find((row) => row.id === record.toolStatusId);
  if (mark) return <StatusChip label={mark.title} tone={statusTone(mark.canonicalTitle ?? mark.title)} />;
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
