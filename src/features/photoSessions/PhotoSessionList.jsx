import {
  List,
  Datagrid,
  TextField,
  NumberField,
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

const PhotoSessionListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("PhotoSessionList.nova_sesiia")} />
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
  <List pagination={<ListPagination />} actions={<PhotoSessionListActions />} title={tr("PhotoSessionList.sesii_ziomky")}>
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField />
      <NumberField source="latitude" label={tr("PhotoSessionList.shyrota")} />
      <NumberField source="longitude" label={tr("PhotoSessionList.dovhota")} />
      <ReferenceField source="actionTypeId" reference="action-types" label={tr("PhotoSessionList.typ_dii")} link={false}>
        <TextField source="title" />
      </ReferenceField>
      <DateField source="createdAt" label={tr("PhotoSessionList.stvoreno")} showTime />
      <RowDeleteButton />
    </Datagrid>
  </List>
);
