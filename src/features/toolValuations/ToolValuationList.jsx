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
import { canEditHere } from "../developer/company";
import { hasAccess } from "../../utils/roles";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";
import { ACTIONS, VALUATIONS_RESOURCE, depreciatedValue } from "./liabilityApi";
import { ActionDialog, CreateLiabilityDialog } from "./liabilityDialogs";
import { LiabilityDetails } from "./LiabilityDetails";
import { col, dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { VehicleDebts } from "./VehicleDebts";
import { HiddenLabel } from "../../components/ColumnLabel";
import { NamedExpandColumn } from "../../components/NamedExpandColumn";
import { ThumbField } from "../../components/Thumb";
import { NarrowCards } from "../../components/NarrowCards";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { formatMoney } from "../../utils/datetime";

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

const DepreciatedValueField = () => {
  const record = useRecordContext();
  const now = useNow();
  if (!record) return null;
  return <Typography variant="body2">{formatMoney(depreciatedValue(record, now))}</Typography>;
};
DepreciatedValueField.defaultProps = { label: tr("ToolValuationList.otsinka_z_urakhuvanniam_znosu") };

// Червона крапка: запис чекає на дію адміністратора.
const AttentionDot = () => {
  const record = useRecordContext();
  if (!record?.needsAttention) return null;
  return (
    <Tooltip
      title={
        record.hasPendingClaim
          ? tr("ToolValuationList.nadislano_kvytantsiiu")
          : tr("ToolValuationList.poshkodzhennia_chekaie_na_pidtverdzhennia")
      }
    >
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
  const approve = {
    key: "approve",
    title: tr("ToolValuationList.pidtverdyty_poshkodzhennia"),
    color: "success",
    icon: <CheckCircleRoundedIcon fontSize="small" />,
  };
  const rejectDamage = {
    key: "reject-damage",
    title: tr("ToolValuationList.vidkhylyty_poshkodzhennia"),
    color: "error",
    icon: <CancelRoundedIcon fontSize="small" />,
  };
  const lost = {
    key: "lost",
    title: tr("ToolValuationList.vtracheno"),
    color: "error",
    icon: <SearchOffRoundedIcon fontSize="small" />,
  };
  const damaged = {
    key: "damaged",
    title: tr("ToolValuationList.poshkodzheno"),
    color: "warning",
    icon: <ReportProblemRoundedIcon fontSize="small" />,
  };
  const compensate = {
    key: "compensate",
    title: tr("ToolValuationList.vidshkodovano"),
    color: "success",
    icon: <PaidRoundedIcon fontSize="small" />,
  };
  const writeOff = {
    key: "write-off",
    title: tr("ToolValuationList.spysaty"),
    icon: <DeleteSweepRoundedIcon fontSize="small" />,
  };
  const edit = {
    key: "edit",
    title: tr("ToolValuationList.redahuvaty"),
    icon: <EditRoundedIcon fontSize="small" />,
  };
  const remove = {
    key: "delete",
    title: tr("ToolValuationList.vydalyty"),
    color: "error",
    icon: <DeleteRoundedIcon fontSize="small" />,
  };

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

  if (!record || !canEditHere("damage.liabilities")) return null;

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
LiabilityActions.defaultProps = { label: tr("ToolValuationList.dii") };

// Сума боргу на картці телефона: у таблиці для неї є колонка.
const DebtAmount = () => {
  const record = useRecordContext();
  if (record?.compensationAmount == null) return null;
  return <Box sx={{ color: "text.primary", fontWeight: 600 }}>{formatMoney(record.compensationAmount)}</Box>;
};

const ValuationActions = () => {
  const [creating, setCreating] = useState(false);

  return (
    <TopToolbar>
      {canEditHere("damage.liabilities") && (
        <Button size="small" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
          {tr("ToolValuationList.dodaty_borh")}
        </Button>
      )}
      <ExportButton filename="ocinka-vtrat" />
      {creating && <CreateLiabilityDialog onClose={() => setCreating(false)} />}
    </TopToolbar>
  );
};

const valuationFilters = [
  <SelectInput
    source="status"
    label={tr("ToolValuationList.status")}
    choices={LIABILITY_STATUS_CHOICES}
    emptyText={tr("ToolValuationList.usi_statusy")}
    key="status"
    alwaysOn
  />,
  <NullableBooleanInput
    source="needsAttention"
    label={tr("ToolValuationList.potrebuie_uvahy")}
    key="needsAttention"
    alwaysOn
  />,
];

export const ToolValuationList = () => {
  const narrow = useNarrowScreen();
  return (
    <>
      <VehicleDebts />
      <List
        pagination={<ListPagination />}
        resource={VALUATIONS_RESOURCE}
        actions={<ValuationActions />}
        filters={valuationFilters}
        sort={{ field: "createdAt", order: "DESC" }}
        title={tr("ToolValuationList.materialna_vidpovidalnist")}
        hasCreate={false}
      >
        {narrow ? (
          <NarrowCards
            photo={<ThumbField kind="tool" source="toolId" />}
            title={
              <ReferenceField source="toolId" reference="tools" link="show" emptyText="—">
                <TextField source="serialNumber" />
              </ReferenceField>
            }
            state={<LiabilityStatusField source="status" />}
            actions={<LiabilityActions />}
            details={<LiabilityDetails />}
          >
            <ReferenceField source="userId" reference="users" link={false}>
              <TextField source="fullName" />
            </ReferenceField>
            {" · "}
            <DateField source="createdAt" {...dateTime(dateLocale())} />
            <DebtAmount />
          </NarrowCards>
        ) : (
          <NamedExpandColumn>
            <Datagrid bulkActionButtons={false} size="small" rowClick={false} expand={<LiabilityDetails />}>
              <AttentionDot label={<HiddenLabel id="marks" />} />
              <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />

              <ReferenceField
                source="toolId"
                reference="tools"
                sortable={false}
                label={tr("ToolValuationList.instrument")}
                link="edit"
                emptyText="—"
                {...col("fit", "key")}
              >
                <TextField source="serialNumber" />
              </ReferenceField>

              <ReferenceField
                source="userId"
                reference="users"
                sortable={false}
                label={tr("ToolValuationList.vidpovidalnyi")}
                link={false}
              >
                <TextField source="fullName" />
              </ReferenceField>

              <LiabilityStatusField source="status" label={tr("ToolValuationList.status")} />

              <NumberField
                source="priceAtAssignment"
                label={tr("ToolValuationList.tsina_pry_vydachi")}
                options={{ maximumFractionDigits: 0 }}
                {...col("num", "minor")}
              />
              <DepreciatedValueField
                label={tr("ToolValuationList.otsinka_z_urakhuvanniam_znosu_2")}
                {...col("fit", "minor")}
              />
              <NumberField
                source="compensationAmount"
                label={tr("ToolValuationList.do_vidshkoduvannia")}
                emptyText="—"
                options={{ maximumFractionDigits: 0 }}
              />

              <DateField
                source="createdAt"
                label={tr("ToolValuationList.vidkryto")}
                {...dateTime(dateLocale())}
                {...col("fit", "minor")}
              />
              <DateField
                source="closedAt"
                label={tr("ToolValuationList.zakryto")}
                {...dateTime(dateLocale())}
                emptyText="—"
                {...col("fit", "minor")}
              />

              <LiabilityActions label={tr("ToolValuationList.dii")} />
            </Datagrid>
          </NamedExpandColumn>
        )}
      </List>
    </>
  );
};
