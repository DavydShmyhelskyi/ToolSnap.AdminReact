import {
  List,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  useRecordContext,
  useListContext,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";
import { TransferStatusField, TRANSFER_STATUS_CHOICES } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";

// Журнал передач техніки між водіями: ініціює водій у застосунку.
const VehicleTransferListActions = () => (
  <TopToolbar>
    <ExportButton filename="peredachi-tehniky" />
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

const filters = [
  <SelectInput
    source="attention"
    label="Потребує уваги"
    choices={[{ id: "yes", name: "Лише з позначками" }]}
    emptyText="Усі"
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="status"
    label="Статус"
    choices={TRANSFER_STATUS_CHOICES}
    emptyText="Усі статуси"
    key="status"
    alwaysOn
  />,
  <ReferenceInput source="toUserId" reference="users" label="Кому" key="to">
    <SelectInput optionText="fullName" label="Кому" emptyText="Будь-хто" />
  </ReferenceInput>,
];

export const VehicleTransferList = () => (
  <List pagination={<ListPagination />}
    actions={<VehicleTransferListActions />}
    filters={filters}
    sort={{ field: "initiatedAt", order: "DESC" }}
    title="Передачі техніки"
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="vehicleId" reference="vehicles" label="Техніка" link="edit" emptyText="—">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <ReferenceField source="fromUserId" reference="users" label="Від кого" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <ReferenceField source="toUserId" reference="users" label="Кому" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <TransferStatusField source="status" label="Статус" />
      <DateField source="initiatedAt" label="Ініційовано" showTime />
      <DateField source="respondedAt" label="Відповідь" showTime emptyText="—" />
      <AttentionField subjectType="vehicle_transfer" label="Позначки" />
    </Datagrid>
  </List>
);
