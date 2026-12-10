import {
  List,
  SimpleList,
  Datagrid,
  TextField,
  BooleanField,
  FunctionField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  DateField,
  EditButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { roleLabel } from "../../utils/roles";

const UserListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати працівника" />
    <ExportButton filename="pracivnyky" />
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

const ActiveField = () => {
  const record = useRecordContext();
  if (!record) return null;
  return record.isActive ? (
    <StatusChip label="Активний" color="success" />
  ) : (
    <StatusChip label="Вимкнений" color="default" />
  );
};
ActiveField.defaultProps = { label: "Стан" };

const userFilters = [
  <SearchInput source="q" alwaysOn placeholder="Пошук за іменем чи логіном" key="q" />,
  <ReferenceInput source="roleId" reference="roles" label="Роль" key="role" alwaysOn>
    <SelectInput optionText={(role) => roleLabel(role.title)} label="Роль" emptyText="Усі ролі" />
  </ReferenceInput>,
];

// Телефон: стовпчик замість широкої таблиці (U7).
const UserSimpleList = () => (
  <SimpleList
    linkType="edit"
    primaryText={(record) => record.fullName}
    secondaryText={(record) => record.username ? `Логін: ${record.username}` : record.email || "—"}
    tertiaryText={(record) => (record.isActive ? "Активний" : "Вимкнений")}
  />
);

export const UserList = () => {
  const narrow = useNarrowScreen();
  return (
  <List pagination={<ListPagination />} actions={<UserListActions />} filters={userFilters} title="Працівники">
    {narrow ? <UserSimpleList /> : (
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="fullName" label="ПІБ" />
      <TextField source="username" label="Логін" emptyText="—" />
      <TextField source="phone" label="Телефон" emptyText="—" />
      <TextField source="email" label="Пошта" emptyText="—" />

      <ReferenceField source="roleId" reference="roles" label="Роль" link={false}>
        <FunctionField render={(role) => roleLabel(role.title)} />
      </ReferenceField>

      <ActiveField label="Стан" />
      <BooleanField source="confirmedEmail" label="Пошту підтверджено" />
      <DateField source="createdAt" label="Створено" showTime />

      <EditButton label="" />
    </Datagrid>
    )}
  </List>
  );
};
