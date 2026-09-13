import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  EditButton,
  DeleteButton,
  TopToolbar,
  CreateButton,
  useRecordContext,
  useListContext,
} from "react-admin";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { MAINTENANCE_KIND_CHOICES, MAINTENANCE_KIND_LABELS } from "./maintenanceKinds";

import { ListPagination } from "../../components/ListPagination";

const Actions = () => (
  <TopToolbar>
    <CreateButton label="Додати запис" />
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

  const color =
    record.kind === "Repair" ? "error" : record.kind === "Scheduled" ? "info" : "default";

  return <StatusChip label={MAINTENANCE_KIND_LABELS[record.kind] ?? record.kind} color={color} />;
};
KindField.defaultProps = { label: "Вид робіт" };

// Напрацювання на момент події: одиниця залежить від категорії техніки.
const UsageField = () => {
  const record = useRecordContext();
  if (!record?.usageAtEvent) {
    return (
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }
  return <Typography variant="body2">{record.usageAtEvent.toLocaleString("uk-UA")}</Typography>;
};
UsageField.defaultProps = { label: "Напрацювання" };

const filters = [
  <SelectInput source="kind" label="Вид робіт" choices={MAINTENANCE_KIND_CHOICES} emptyText="Усі" key="kind" alwaysOn />,
  <ReferenceInput source="vehicleId" reference="vehicles" label="Техніка" key="vehicle" alwaysOn>
    <SelectInput optionText="plateNumber" label="Техніка" emptyText="Уся техніка" />
  </ReferenceInput>,
];

export const VehicleMaintenanceList = () => (
  <List pagination={<ListPagination />} actions={<Actions />} filters={filters} sort={{ field: "performedAt", order: "DESC" }} title="ТО і ремонт">
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />

      <ReferenceField source="vehicleId" reference="vehicles" label="Техніка" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <KindField label="Вид робіт" />
      <DateField source="performedAt" label="Виконано" />
      <UsageField label="Напрацювання" />
      <NumberField source="cost" label="Вартість, ₴" options={{ maximumFractionDigits: 0 }} />
      <DateField source="nextDueAt" label="Наступне ТО" emptyText="—" />
      <TextField source="note" label="Примітка" emptyText="—" />

      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
