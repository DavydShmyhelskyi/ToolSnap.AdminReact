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
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { TransferStatusField, TRANSFER_STATUS_CHOICES } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";

// Передачі ініціюють працівники з мобільного застосунку (POST /tool-transfers),
// тому в панелі це журнал: хто → кому → коли → чим закінчилось.
const ToolTransferListActions = () => (
  <TopToolbar>
    <ExportButton filename="peredachi" />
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

// Інструмент сервер віддає через призначення, тож toolId може бути порожнім,
// якщо призначення не підвантажилось.
const TransferToolField = () => {
  const record = useRecordContext();
  if (!record?.toolId) {
    return (
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }

  return (
    <ReferenceField source="toolId" reference="tools" link="edit">
      <TextField source="serialNumber" />
    </ReferenceField>
  );
};
TransferToolField.defaultProps = { label: "Інструмент" };

const transferFilters = [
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
  <ReferenceInput source="fromUserId" reference="users" label="Від кого" key="from">
    <SelectInput optionText="fullName" label="Від кого" emptyText="Будь-хто" />
  </ReferenceInput>,
  <ReferenceInput source="toUserId" reference="users" label="Кому" key="to">
    <SelectInput optionText="fullName" label="Кому" emptyText="Будь-хто" />
  </ReferenceInput>,
];

export const ToolTransferList = () => (
  <List pagination={<ListPagination />}
    actions={<ToolTransferListActions />}
    filters={transferFilters}
    sort={{ field: "initiatedAt", order: "DESC" }}
    title="Передачі інструменту"
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />
      <TransferToolField label="Інструмент" />

      <ReferenceField source="fromUserId" reference="users" label="Від кого" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <ReferenceField source="toUserId" reference="users" label="Кому" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <TransferStatusField source="status" label="Статус" />
      <DateField source="initiatedAt" label="Ініційовано" showTime />
      <DateField source="respondedAt" label="Відповідь" showTime emptyText="—" />
      <AttentionField subjectType="tool_transfer" label="Позначки" />
    </Datagrid>
  </List>
);
