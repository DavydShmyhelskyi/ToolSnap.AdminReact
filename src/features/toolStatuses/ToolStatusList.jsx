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

const ToolStatusListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати статус" />
    <ExportButton filename="statusy" />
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

export const ToolStatusList = () => (
  <List pagination={<ListPagination />} actions={<ToolStatusListActions />} filters={filters} title="Статуси інструменту">
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      Напр.: доступний, використовується, на обслуговуванні, втрачений.
    </AutoHideAlert>
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Статус" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
