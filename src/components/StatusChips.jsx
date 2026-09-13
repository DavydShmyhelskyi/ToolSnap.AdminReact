import { Chip } from "@mui/material";
import { useRecordContext, useGetOne } from "react-admin";

// Єдиний вигляд статусних «чипів» по всій панелі: колір читається швидше за текст.
export const StatusChip = ({ label, color = "default", variant = "filled", size = "small" }) => (
  <Chip
    label={label}
    color={color}
    size={size}
    variant={variant}
    sx={{ fontWeight: 600, borderRadius: 1 }}
  />
);

// Статуси інструмента — це рядки з довідника tool_statuses, тому колір
// підбираємо за ключовими словами, а не за фіксованим переліком.
const colorForToolStatus = (title = "") => {
  const value = title.toLowerCase();
  if (/(доступ|наявн|вільн|available|free)/.test(value)) return "success";
  if (/(використ|видан|роботі|in use|issued)/.test(value)) return "info";
  if (/(обслугов|ремонт|сервіс|maintenance|repair)/.test(value)) return "warning";
  if (/(втрач|загубл|списан|lost|broken|пошкодж)/.test(value)) return "error";
  return "default";
};

export const ToolStatusChipField = (props) => {
  const { source = "toolStatusId" } = props;
  const record = useRecordContext(props);
  const statusId = record?.[source];
  const { data, isLoading } = useGetOne("tool-statuses", { id: statusId }, { enabled: Boolean(statusId) });

  if (!statusId) return <StatusChip label="—" />;
  if (isLoading) return <StatusChip label="…" />;

  const title = data?.title ?? "невідомо";
  return <StatusChip label={title} color={colorForToolStatus(title)} />;
};
ToolStatusChipField.defaultProps = { label: "Статус" };

// Стан видачі: видано / повернуто / прострочено.
export const AssignmentStateField = (props) => {
  const record = useRecordContext(props);
  if (!record) return null;

  if (record.returnedAt) return <StatusChip label="Повернуто" color="success" />;
  if (record.isOverdue) return <StatusChip label="Прострочено" color="error" />;
  if (record.dueAt) return <StatusChip label="Видано (є термін)" color="info" />;
  return <StatusChip label="Видано" color="info" />;
};
AssignmentStateField.defaultProps = { label: "Стан" };

// Статус передачі інструмента між працівниками (enum сервера).
const TRANSFER_STATUS = {
  Pending: { label: "Очікує", color: "warning" },
  Accepted: { label: "Прийнято", color: "success" },
  Rejected: { label: "Відхилено", color: "error" },
  Cancelled: { label: "Скасовано", color: "default" },
};

export const TransferStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = TRANSFER_STATUS[raw] ?? { label: raw ?? "—", color: "default" };
  return <StatusChip label={preset.label} color={preset.color} />;
};
TransferStatusField.defaultProps = { label: "Статус" };

// Статус матеріальної відповідальності (життєвий цикл зобов'язання).
const LIABILITY_STATUS = {
  Open: { label: "Активне", color: "info" },
  Returned: { label: "Повернуто", color: "success" },
  Transferred: { label: "Передано", color: "default" },
  Damaged: { label: "Пошкоджено", color: "warning" },
  Lost: { label: "Втрачено", color: "error" },
  Compensated: { label: "Відшкодовано", color: "success" },
  WrittenOff: { label: "Списано", color: "default" },
};

export const LiabilityStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = LIABILITY_STATUS[raw] ?? { label: raw ?? "—", color: "default" };
  return <StatusChip label={preset.label} color={preset.color} />;
};
LiabilityStatusField.defaultProps = { label: "Статус" };

export const LIABILITY_STATUS_CHOICES = Object.entries(LIABILITY_STATUS).map(([id, preset]) => ({
  id,
  name: preset.label,
}));

export const TRANSFER_STATUS_CHOICES = Object.entries(TRANSFER_STATUS).map(([id, preset]) => ({
  id,
  name: preset.label,
}));
