import {
  List,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  DateField,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";

const PhotoSessionListActions = () => (
  <TopToolbar>
    <CreateButton label="Нова сесія" />
    <ExportButton filename="sesii-zyomky" />
  </TopToolbar>
);

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex(r => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

export const PhotoSessionList = () => (
  <List pagination={<ListPagination />} actions={<PhotoSessionListActions />} title="Сесії зйомки">
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <NumberField source="latitude" label="Широта" />
      <NumberField source="longitude" label="Довгота" />
      <ReferenceField source="actionTypeId" reference="action-types" label="Тип дії" link={false}>
        <TextField source="title" />
      </ReferenceField>
      <DateField source="createdAt" label="Створено" showTime />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
