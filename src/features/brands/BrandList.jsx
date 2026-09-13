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
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";

const BrandListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати бренд" />
    <ExportButton filename="brendy" />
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

export const BrandList = () => (
  <List pagination={<ListPagination />} actions={<BrandListActions />} filters={filters} title="Бренди">
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Бренд" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
