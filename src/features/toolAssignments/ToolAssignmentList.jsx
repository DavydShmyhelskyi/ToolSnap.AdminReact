import {
  List,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  EditButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { AssignmentStateField } from "../../components/StatusChips";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";

const ToolAssignmentListActions = () => (
  <TopToolbar>
    <CreateButton label="Видати інструмент" />
    <ExportButton filename="vydachi" />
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

// Наскільки прострочено — рахуємо від dueAt, поки інструмент не повернуто.
const OverdueForField = () => {
  const record = useRecordContext();
  const now = useNow();

  if (!now || !record?.dueAt || record.returnedAt || !record.isOverdue) {
    return (
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }

  const days = Math.floor((now - new Date(record.dueAt).getTime()) / 86_400_000);
  const label = days >= 1 ? `${days} дн.` : "менше доби";

  return (
    <Typography variant="body2" color="error.main" fontWeight={600}>
      {label}
    </Typography>
  );
};
OverdueForField.defaultProps = { label: "Прострочено на" };

const assignmentFilters = [
  <SelectInput
    source="attention"
    label="Потребує уваги"
    choices={[{ id: "yes", name: "Лише з позначками" }]}
    emptyText="Усі"
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="state"
    label="Стан"
    emptyText="Усі"
    choices={[
      { id: "issued", name: "На руках" },
      { id: "overdue", name: "Прострочені" },
      { id: "returned", name: "Повернуті" },
    ]}
    key="state"
    alwaysOn
  />,
  <ReferenceInput source="userId" reference="users" label="Працівник" key="user" alwaysOn>
    <SelectInput optionText="fullName" label="Працівник" emptyText="Усі працівники" />
  </ReferenceInput>,
  <ReferenceInput source="toolId" reference="tools" label="Інструмент" key="tool">
    <SelectInput optionText="serialNumber" label="Інструмент" emptyText="Будь-який" />
  </ReferenceInput>,
];

export const ToolAssignmentList = () => (
  <List pagination={<ListPagination />}
    actions={<ToolAssignmentListActions />}
    filters={assignmentFilters}
    sort={{ field: "takenAt", order: "DESC" }}
    title="Видачі та повернення"
  >
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />

      <ReferenceField source="toolId" reference="tools" label="Інструмент" link="edit">
        <TextField source="serialNumber" />
      </ReferenceField>

      <ReferenceField source="userId" reference="users" label="Працівник" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <AssignmentStateField label="Стан" />
      <DateField source="takenAt" label="Видано" showTime />
      <DateField source="dueAt" label="Повернути до" showTime emptyText="—" />
      <OverdueForField label="Прострочено на" />
      <DateField source="returnedAt" label="Повернуто" showTime emptyText="—" />

      <EditButton label="" />
      <AttentionField subjectType="tool_assignment" label="Позначки" />
    </Datagrid>
  </List>
);
