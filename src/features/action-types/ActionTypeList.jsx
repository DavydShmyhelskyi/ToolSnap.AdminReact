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

const ActionTypeListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати тип дії" />
    <ExportButton filename="typy-diy" />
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

export const ActionTypeList = () => (
  <List pagination={<ListPagination />} actions={<ActionTypeListActions />} filters={filters} title="Типи дій">
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      Використовуються сесіями зйомки: видача, повернення, інвентаризація.
    </AutoHideAlert>
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Тип дії" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
