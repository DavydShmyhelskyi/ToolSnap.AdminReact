import { Typography } from "@mui/material";
import { useRecordContext, useGetList, useGetOne } from "react-admin";
import { StatusChip } from "./StatusChips";
import { tr } from "../i18n";

// Сервер не має ендпоінта «хто зараз тримає інструмент», тому визначаємо це
// з активної видачі: returnedAt === null. Список видач тягнеться один раз на
// рендер таблиці й кешується react-admin.
const useActiveAssignment = (toolId) => {
  const { data, isLoading } = useGetList(
    "tool-assignments",
    { pagination: { page: 1, perPage: 1000 }, sort: { field: "takenAt", order: "DESC" } },
    { enabled: Boolean(toolId) }
  );

  const assignment = (data ?? []).find((a) => a.toolId === toolId && !a.returnedAt);
  return { assignment, isLoading };
};

// Наявність інструмента: вільний / на руках / прострочений.
export const ToolAvailabilityField = (props) => {
  const record = useRecordContext(props);
  const { assignment, isLoading } = useActiveAssignment(record?.id);

  if (!record) return null;
  if (isLoading) return <StatusChip label="…" />;
  if (!assignment) return <StatusChip label={tr("ToolHoldingFields.v_naiavnosti")} tone="success" />;
  if (assignment.isOverdue) return <StatusChip label={tr("ToolHoldingFields.prostrocheno")} tone="error" />;
  return <StatusChip label={tr("ToolHoldingFields.vydano")} tone="info" />;
};
ToolAvailabilityField.defaultProps = { label: tr("ToolHoldingFields.naiavnist") };

// Хто зараз тримає інструмент (порожньо, якщо на складі).
export const CurrentHolderField = (props) => {
  const record = useRecordContext(props);
  const { assignment } = useActiveAssignment(record?.id);
  const { data: user } = useGetOne(
    "users",
    { id: assignment?.userId },
    { enabled: Boolean(assignment?.userId) }
  );

  if (!record) return null;
  if (!assignment) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  return <Typography variant="body2">{user?.fullName ?? "…"}</Typography>;
};
CurrentHolderField.defaultProps = { label: tr("ToolHoldingFields.khto_trymaie") };
