import {
  List,
  Datagrid,
  TextField,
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

const ToolPhotoListActions = () => (
  <TopToolbar>
    <CreateButton label="Завантажити фото" />
    <ExportButton filename="foto-instrumentu" />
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

export const ToolPhotoList = () => (
  <List pagination={<ListPagination />} actions={<ToolPhotoListActions />} title="Фото інструменту">
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="originalName" label="Файл" />
      <ReferenceField source="toolId" reference="tools" label="Інструмент" link="edit">
        <TextField source="serialNumber" />
      </ReferenceField>
      <DateField source="uploadDate" label="Завантажено" showTime />
      <ReferenceField source="photoTypeId" reference="photo-types" label="Тип фото" link={false}>
        <TextField source="title" />
      </ReferenceField>
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
