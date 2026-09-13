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

const PhotoTypeListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати тип фото" />
    <ExportButton filename="typy-foto" />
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

export const PhotoTypeList = () => (
  <List pagination={<ListPagination />} actions={<PhotoTypeListActions />} filters={filters} title="Типи фото">
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Тип фото" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
