import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  ReferenceField,
  SelectInput,
  TopToolbar,
  NullableBooleanInput,
  useRecordContext,
  useListContext,
  usePermissions,
} from "react-admin";
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import SearchOffRoundedIcon from "@mui/icons-material/SearchOffRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import DeleteSweepRoundedIcon from "@mui/icons-material/DeleteSweepRounded";
import { ExportButton } from "../../components/ExportButton";
import { LiabilityStatusField, LIABILITY_STATUS_CHOICES } from "../../components/StatusChips";
import { hasAccess } from "../../utils/roles";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";
import { ACTIONS, VALUATIONS_RESOURCE } from "./liabilityApi";
import { ActionDialog, CreateLiabilityDialog } from "./liabilityDialogs";
import { LiabilityDetails } from "./LiabilityDetails";

// Ресурс сервера: GET /tool-valuations/liabilities (+ PATCH-дії життєвого циклу).
// Назва ресурсу react-admin («tool-valuations») лишається короткою для роуту,
// а запити йдуть на вкладений шлях (VALUATIONS_RESOURCE).

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

// Залишкова вартість = ціна на момент видачі мінус знос (10% за рік володіння,
// але не більше 70%). Це орієнтир для поля «до відшкодування».
const depreciatedValue = (record, now) => {
  if (!record?.priceAtAssignment) return 0;
  const startedAt = record.assignedAt ?? record.createdAt;
  const years = startedAt && now ? (now - new Date(startedAt).getTime()) / 31_536_000_000 : 0;
  const wear = Math.min(0.7, Math.max(0, years) * 0.1);
  return Math.round(record.priceAtAssignment * (1 - wear));
};

const DepreciatedValueField = () => {
  const record = useRecordContext();
  const now = useNow();
  if (!record) return null;
  return <Typography variant="body2">{depreciatedValue(record, now)} ₴</Typography>;
};
DepreciatedValueField.defaultProps = { label: "Оцінка (з урахуванням зносу)" };

// Червона крапка: запис чекає на дію адміністратора.
const AttentionDot = () => {
  const record = useRecordContext();
  if (!record?.needsAttention) return null;
  return (
    <Tooltip title={record.hasPendingClaim ? "Надіслано квитанцію" : "Пошкодження чекає на підтвердження"}>
      <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "error.main" }} />
    </Tooltip>
  );
};
AttentionDot.defaultProps = { label: "" };

const ActionButton = ({ title, color, icon, onClick }) => (
  <Tooltip title={title}>
    <IconButton size="small" color={color} onClick={onClick} aria-label={title}>
      {icon}
    </IconButton>
  </Tooltip>
);

// Набір кнопок залежить від стану запису: показуємо лише те, що сервер дозволить.
const actionsFor = (record, canFinance) => {
  const approve = { key: "approve", title: "Підтвердити пошкодження", color: "success", icon: <CheckCircleRoundedIcon fontSize="small" /> };
  const rejectDamage = { key: "reject-damage", title: "Відхилити пошкодження", color: "error", icon: <CancelRoundedIcon fontSize="small" /> };
  const lost = { key: "lost", title: "Втрачено", color: "error", icon: <SearchOffRoundedIcon fontSize="small" /> };
  const damaged = { key: "damaged", title: "Пошкоджено", color: "warning", icon: <ReportProblemRoundedIcon fontSize="small" /> };
  const compensate = { key: "compensate", title: "Відшкодовано", color: "success", icon: <PaidRoundedIcon fontSize="small" /> };
  const writeOff = { key: "write-off", title: "Списати", icon: <DeleteSweepRoundedIcon fontSize="small" /> };
  const edit = { key: "edit", title: "Редагувати", icon: <EditRoundedIcon fontSize="small" /> };
  const remove = { key: "delete", title: "Видалити", color: "error", icon: <DeleteRoundedIcon fontSize="small" /> };

  switch (record.status) {
    case "DamageReported":
      return [approve, rejectDamage, remove];
    case "Open":
      return [lost, damaged];
    case "Damaged":
    case "Lost":
      return [...(canFinance ? [compensate, writeOff] : []), edit, remove];
    case "Compensated":
    case "WrittenOff":
      return [edit, remove];
    default:
      return [];
  }
};

const LiabilityActions = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const [action, setAction] = useState(null);

  if (!record) return null;

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "nowrap" }}>
        {actionsFor(record, hasAccess(permissions, "finance")).map(({ key, ...button }) => (
          <ActionButton key={key} {...button} onClick={() => setAction(ACTIONS[key])} />
        ))}
      </Box>

      {action && <ActionDialog action={action} record={record} onClose={() => setAction(null)} />}
    </>
  );
};
LiabilityActions.defaultProps = { label: "Дії" };

const ValuationActions = () => {
  const [creating, setCreating] = useState(false);

  return (
    <TopToolbar>
      <Button size="small" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
        Додати борг
      </Button>
      <ExportButton filename="ocinka-vtrat" />
      {creating && <CreateLiabilityDialog onClose={() => setCreating(false)} />}
    </TopToolbar>
  );
};

const valuationFilters = [
  <SelectInput
    source="status"
    label="Статус"
    choices={LIABILITY_STATUS_CHOICES}
    emptyText="Усі статуси"
    key="status"
    alwaysOn
  />,
  <NullableBooleanInput source="needsAttention" label="Потребує уваги" key="needsAttention" alwaysOn />,
];

export const ToolValuationList = () => (
  <List pagination={<ListPagination />}
    resource={VALUATIONS_RESOURCE}
    actions={<ValuationActions />}
    filters={valuationFilters}
    sort={{ field: "createdAt", order: "DESC" }}
    title="Матеріальна відповідальність"
    hasCreate={false}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false} expand={<LiabilityDetails />}>
      <AttentionDot label="" />
      <RowNumberField />

      <ReferenceField source="toolId" reference="tools" label="Інструмент" link="edit" emptyText="—">
        <TextField source="serialNumber" />
      </ReferenceField>

      <ReferenceField source="userId" reference="users" label="Відповідальний" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <LiabilityStatusField source="status" label="Статус" />

      <NumberField
        source="priceAtAssignment"
        label="Ціна при видачі, ₴"
        options={{ maximumFractionDigits: 0 }}
      />
      <DepreciatedValueField label="Оцінка з урахуванням зносу" />
      <NumberField
        source="compensationAmount"
        label="До відшкодування, ₴"
        emptyText="—"
        options={{ maximumFractionDigits: 0 }}
      />

      <DateField source="createdAt" label="Відкрито" showTime />
      <DateField source="closedAt" label="Закрито" showTime emptyText="—" />

      <LiabilityActions label="Дії" />
    </Datagrid>
  </List>
);
