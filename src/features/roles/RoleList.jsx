import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  EditButton,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";

const RoleListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати роль" />
    <ExportButton filename="roli" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder="Пошук" key="q" />];

export const RoleList = () => (
  <List pagination={<ListPagination />} actions={<RoleListActions />} filters={filters} title="Ролі">
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      Панель розрізняє власника, адміністратора й робітника (utils/roles.js).
    </AutoHideAlert>
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Роль" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
