import {
  List,
  Datagrid,
  TextField,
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
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";

const Actions = () => (
  <TopToolbar>
    <CreateButton label="Додати документ" />
    <ExportButton filename="dokumenty-tehniky" />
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

// Строк дії - головне, заради чого ці записи ведуть.
const ValidityField = () => {
  const record = useRecordContext();
  const now = useNow();

  if (!record?.validTo) return <StatusChip label="без строку" color="default" variant="outlined" />;

  const days = Math.floor((new Date(record.validTo).getTime() - now) / 86_400_000);

  if (days < 0) return <StatusChip label="прострочено" color="error" />;
  if (days <= 30) return <StatusChip label={`спливає за ${days} дн.`} color="warning" />;
  return <StatusChip label="чинний" color="success" />;
};
ValidityField.defaultProps = { label: "Строк дії" };

const filters = [
  <ReferenceInput source="vehicleId" reference="vehicles" label="Техніка" key="vehicle" alwaysOn>
    <SelectInput optionText="plateNumber" label="Техніка" emptyText="Уся техніка" />
  </ReferenceInput>,
  <ReferenceInput
    source="vehicleDocumentTypeId"
    reference="vehicle-document-types"
    label="Тип документа"
    key="type"
    alwaysOn
  >
    <SelectInput optionText="title" label="Тип документа" emptyText="Усі типи" />
  </ReferenceInput>,
];

export const VehicleDocumentList = () => (
  <List pagination={<ListPagination />} actions={<Actions />} filters={filters} sort={{ field: "validTo", order: "ASC" }} title="Документи техніки">
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />

      <ReferenceField source="vehicleId" reference="vehicles" label="Техніка" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <ReferenceField
        source="vehicleDocumentTypeId"
        reference="vehicle-document-types"
        label="Тип"
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      <TextField source="number" label="Номер" emptyText="—" />
      <ValidityField label="Строк дії" />
      <DateField source="validFrom" label="Діє з" emptyText="—" />
      <DateField source="validTo" label="Діє до" emptyText="—" />

      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
