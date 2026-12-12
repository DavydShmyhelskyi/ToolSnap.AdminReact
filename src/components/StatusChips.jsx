import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useRecordContext, useGetOne } from "react-admin";
import { statusTone } from "./tableTokens";

// Єдина семантична система статусів для ВСІХ списків застосунку.
// Тільки ці п'ять варіантів — нових кольорів не додаємо:
//   success  — працює, доступний, вільний
//   warning  — обслуговування, ремонт, потребує уваги
//   error    — прострочення, втрата, поломка
//   info     — закріплено, видано (нейтральна інформація)
//   neutral  — простій, списано, невідомо
const TONE_PALETTE = {
  success: "success",
  warning: "warning",
  error: "error",
  info: "info",
  neutral: null, // сірий, поза семантичною палітрою теми
};

/**
 * Приглушений бейдж: світла підкладка + темніший текст того самого
 * відтінку. Насичену заливку навмисно не використовуємо — у таблиці вона
 * перетягує увагу на себе.
 */
export const StatusChip = ({ label, tone, color, size = "small" }) => {
  // color лишається для зворотної сумісності зі старими викликами.
  const resolved = tone ?? (color && color !== "default" ? color : "neutral");

  return (
    <Chip
      label={label}
      size={size}
      sx={(theme) => {
        const key = TONE_PALETTE[resolved] ?? null;
        const isDark = theme.palette.mode === "dark";

        if (!key) {
          return {
            fontWeight: 600,
            borderRadius: 1,
            backgroundColor: alpha(theme.palette.text.primary, isDark ? 0.16 : 0.08),
            color: theme.palette.text.secondary,
            border: `1px solid ${alpha(theme.palette.text.primary, 0.16)}`,
          };
        }

        const base = theme.palette[key].main;

        return {
          fontWeight: 600,
          borderRadius: 1,
          backgroundColor: alpha(base, isDark ? 0.24 : 0.14),
          color: isDark ? theme.palette[key].light : theme.palette[key].dark,
          border: `1px solid ${alpha(base, 0.3)}`,
        };
      }}
    />
  );
};

export const ToolStatusChipField = (props) => {
  const { source = "toolStatusId" } = props;
  const record = useRecordContext(props);
  const statusId = record?.[source];
  const { data, isLoading } = useGetOne("tool-statuses", { id: statusId }, { enabled: Boolean(statusId) });

  if (!statusId) return <StatusChip label="—" />;
  if (isLoading) return <StatusChip label="…" />;

  const title = data?.title ?? "невідомо";
  return <StatusChip label={title} tone={statusTone(title)} />;
};
ToolStatusChipField.defaultProps = { label: "Статус" };

// Стан видачі: видано / повернуто / прострочено.
export const AssignmentStateField = (props) => {
  const record = useRecordContext(props);
  if (!record) return null;

  if (record.cancelledAt) return <StatusChip label="Скасовано" tone="neutral" />;
  if (record.returnedAt) return <StatusChip label="Повернуто" tone="success" />;
  if (record.isOverdue) return <StatusChip label="Прострочено" tone="error" />;
  if (record.dueAt) return <StatusChip label="Видано (є термін)" tone="info" />;
  return <StatusChip label="Видано" tone="info" />;
};
AssignmentStateField.defaultProps = { label: "Стан" };

// Статус передачі інструмента між працівниками (enum сервера).
const TRANSFER_STATUS = {
  Pending: { label: "Очікує", tone: "warning" },
  Accepted: { label: "Прийнято", tone: "success" },
  Rejected: { label: "Відхилено", tone: "error" },
  Cancelled: { label: "Скасовано", tone: "neutral" },
};

export const TransferStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = TRANSFER_STATUS[raw] ?? { label: raw ?? "—", tone: "neutral" };
  return <StatusChip label={preset.label} tone={preset.tone} />;
};
TransferStatusField.defaultProps = { label: "Статус" };

// Статус матеріальної відповідальності (життєвий цикл зобов'язання).
const LIABILITY_STATUS = {
  Open: { label: "Активне", tone: "info" },
  Returned: { label: "Повернуто", tone: "success" },
  Transferred: { label: "Передано", tone: "neutral" },
  DamageReported: { label: "Очікує підтвердження", tone: "warning" },
  Damaged: { label: "Пошкоджено", tone: "warning" },
  Lost: { label: "Втрачено", tone: "error" },
  Compensated: { label: "Відшкодовано", tone: "success" },
  WrittenOff: { label: "Списано", tone: "neutral" },
  Cancelled: { label: "Скасовано", tone: "neutral" },
};

export const LiabilityStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = LIABILITY_STATUS[raw] ?? { label: raw ?? "—", tone: "neutral" };
  return <StatusChip label={preset.label} tone={preset.tone} />;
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
