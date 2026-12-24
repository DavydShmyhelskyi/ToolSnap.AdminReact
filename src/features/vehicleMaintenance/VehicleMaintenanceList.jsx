import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  CreateButton,
  useRecordContext,
  useListContext,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { MAINTENANCE_KIND_CHOICES, MAINTENANCE_KIND_LABELS } from "./maintenanceKinds";

import { ListPagination } from "../../components/ListPagination";
import { col } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { RowEditButton, RowDeleteButton } from "../../components/RowButtons";
import { HiddenLabel } from "../../components/ColumnLabel";

const Actions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleMaintenanceList.dodaty_zapys")} />
    <ExportButton filename="to-i-remont" />
  </TopToolbar>
);

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

const KindField = () => {
  const record = useRecordContext();
  if (!record) return null;

  const color = record.kind === "Repair" ? "error" : record.kind === "Scheduled" ? "info" : "default";

  return <StatusChip label={MAINTENANCE_KIND_LABELS[record.kind] ?? record.kind} color={color} />;
};
KindField.defaultProps = { label: tr("VehicleMaintenanceList.vyd_robit") };

// Напрацювання на момент події: одиниця залежить від категорії техніки.
const UsageField = () => {
  const record = useRecordContext();
  if (!record?.usageAtEvent) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }
  return <Typography variant="body2">{record.usageAtEvent.toLocaleString(dateLocale())}</Typography>;
};
UsageField.defaultProps = { label: tr("VehicleMaintenanceList.napratsiuvannia") };

const filters = [
  <SelectInput
    source="kind"
    label={tr("VehicleMaintenanceList.vyd_robit")}
    choices={MAINTENANCE_KIND_CHOICES}
    emptyText={tr("VehicleMaintenanceList.usi")}
    key="kind"
    alwaysOn
  />,
  <ReferenceInput
    source="vehicleId"
    reference="vehicles"
    label={tr("VehicleMaintenanceList.tekhnika")}
    key="vehicle"
    alwaysOn
  >
    <SearchSelect
      optionText="plateNumber"
      label={tr("VehicleMaintenanceList.tekhnika")}
      emptyText={tr("VehicleMaintenanceList.usia_tekhnika")}
    />
  </ReferenceInput>,
];

export const VehicleMaintenanceList = () => (
  <List
    pagination={<ListPagination />}
    actions={<Actions />}
    filters={filters}
    sort={{ field: "performedAt", order: "DESC" }}
    title={tr("VehicleMaintenanceList.to_i_remont")}
  >
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />

      <ReferenceField
        source="vehicleId"
        reference="vehicles"
        sortable={false}
        label={tr("VehicleMaintenanceList.tekhnika")}
        link="edit"
        {...col("fit", "key")}
      >
        <TextField source="plateNumber" emptyText={tr("VehicleMaintenanceList.bez_nomera")} />
      </ReferenceField>

      <KindField label={tr("VehicleMaintenanceList.vyd_robit")} />
      <DateField source="performedAt" label={tr("VehicleMaintenanceList.vykonano")} />
      <UsageField label={tr("VehicleMaintenanceList.napratsiuvannia")} {...col("fit", "minor")} />
      <NumberField
        source="cost"
        label={tr("VehicleMaintenanceList.vartist")}
        options={{ maximumFractionDigits: 0 }}
      />
      <DateField source="nextDueAt" label={tr("VehicleMaintenanceList.nastupne_to")} emptyText="—" />
      <TextField
        source="note"
        label={tr("VehicleMaintenanceList.prymitka")}
        emptyText="—"
        {...col("minor")}
      />

      <RowEditButton label={<HiddenLabel id="actions" />} />
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
