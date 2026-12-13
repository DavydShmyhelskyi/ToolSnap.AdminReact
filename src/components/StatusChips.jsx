import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useRecordContext, useGetOne } from "react-admin";
import { statusTone } from "./tableTokens";
import { dictName, tr } from "../i18n";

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
            color: isDark ? "#c3cce3" : theme.palette.text.secondary,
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

  const title = data?.title ?? tr("StatusChips.nevidomo");
  return <StatusChip label={dictName(statusId, title)} tone={statusTone(title)} />;
};
ToolStatusChipField.defaultProps = { label: tr("StatusChips.status") };

// Стан видачі: видано / повернуто / прострочено.
export const AssignmentStateField = (props) => {
  const record = useRecordContext(props);
  if (!record) return null;

  if (record.cancelledAt) return <StatusChip label={tr("StatusChips.skasovano")} tone="neutral" />;
  if (record.returnedAt) return <StatusChip label={tr("StatusChips.povernuto")} tone="success" />;
  if (record.isOverdue) return <StatusChip label={tr("StatusChips.prostrocheno")} tone="error" />;
  if (record.dueAt) return <StatusChip label={tr("StatusChips.vydano_ie_termin")} tone="info" />;
  return <StatusChip label={tr("StatusChips.vydano")} tone="info" />;
};
AssignmentStateField.defaultProps = { label: tr("StatusChips.stan") };

// Статус передачі інструмента між працівниками (enum сервера).
const TRANSFER_STATUS = {
  Pending: { label: tr("StatusChips.ochikuie"), tone: "warning" },
  Accepted: { label: tr("StatusChips.pryiniato"), tone: "success" },
  Rejected: { label: tr("StatusChips.vidkhyleno"), tone: "error" },
  Cancelled: { label: tr("StatusChips.skasovano"), tone: "neutral" },
};

export const TransferStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = TRANSFER_STATUS[raw] ?? { label: raw ?? "—", tone: "neutral" };
  return <StatusChip label={preset.label} tone={preset.tone} />;
};
TransferStatusField.defaultProps = { label: tr("StatusChips.status") };

// Статус матеріальної відповідальності (життєвий цикл зобов'язання).
const LIABILITY_STATUS = {
  Open: { label: tr("StatusChips.aktyvne"), tone: "info" },
  Returned: { label: tr("StatusChips.povernuto"), tone: "success" },
  Transferred: { label: tr("StatusChips.peredano"), tone: "neutral" },
  DamageReported: { label: tr("StatusChips.ochikuie_pidtverdzhennia"), tone: "warning" },
  Damaged: { label: tr("StatusChips.poshkodzheno"), tone: "warning" },
  Lost: { label: tr("StatusChips.vtracheno"), tone: "error" },
  Compensated: { label: tr("StatusChips.vidshkodovano"), tone: "success" },
  WrittenOff: { label: tr("StatusChips.spysano"), tone: "neutral" },
  Cancelled: { label: tr("StatusChips.skasovano"), tone: "neutral" },
};

export const LiabilityStatusField = (props) => {
  const { source = "status" } = props;
  const record = useRecordContext(props);
  const raw = record?.[source];
  const preset = LIABILITY_STATUS[raw] ?? { label: raw ?? "—", tone: "neutral" };
  return <StatusChip label={preset.label} tone={preset.tone} />;
};
LiabilityStatusField.defaultProps = { label: tr("StatusChips.status") };

export const LIABILITY_STATUS_CHOICES = Object.entries(LIABILITY_STATUS).map(([id, preset]) => ({
  id,
  name: preset.label,
}));

export const TRANSFER_STATUS_CHOICES = Object.entries(TRANSFER_STATUS).map(([id, preset]) => ({
  id,
  name: preset.label,
}));
