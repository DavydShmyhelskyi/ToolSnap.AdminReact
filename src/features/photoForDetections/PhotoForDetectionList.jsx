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

const PhotoForDetectionListActions = () => (
  <TopToolbar>
    <CreateButton label="Завантажити фото" />
    <ExportButton filename="foto-dlya-rozpiznavannya" />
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

export const PhotoForDetectionList = () => (
  <List pagination={<ListPagination />} actions={<PhotoForDetectionListActions />} title="Фото для розпізнавання">
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <ReferenceField source="photoSessionId" reference="photo-sessions" label="Сесія зйомки" link={false}>
        <TextField source="id" />
      </ReferenceField>
      <TextField source="originalName" label="Файл" />
      <DateField source="uploadDate" label="Завантажено" showTime />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
