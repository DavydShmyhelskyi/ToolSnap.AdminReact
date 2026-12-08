import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";

const PhotoTypeListActions = () => (
  <TopToolbar>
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
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Тип фото" />
    </Datagrid>
  </List>
);
