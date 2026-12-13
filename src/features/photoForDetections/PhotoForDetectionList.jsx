import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  DateField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { RowDeleteButton } from "../../components/RowButtons";

const PhotoForDetectionListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("PhotoForDetectionList.zavantazhyty_foto")} />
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
  <List pagination={<ListPagination />} actions={<PhotoForDetectionListActions />} title={tr("PhotoForDetectionList.foto_dlia_rozpiznavannia")}>
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <ReferenceField source="photoSessionId" reference="photo-sessions" label={tr("PhotoForDetectionList.sesiia_ziomky")} link={false}>
        <TextField source="id" />
      </ReferenceField>
      <TextField source="originalName" label={tr("PhotoForDetectionList.fail")} />
      <DateField source="uploadDate" label={tr("PhotoForDetectionList.zavantazheno")} showTime />
      <RowDeleteButton />
    </Datagrid>
  </List>
);
