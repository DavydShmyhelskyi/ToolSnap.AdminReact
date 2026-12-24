import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";
import { TableDateField } from "../../components/TableDateField";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { RowDeleteButton } from "../../components/RowButtons";
import { ThumbField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";

const ToolPhotoListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("ToolPhotoList.zavantazhyty_foto")} />
    <ExportButton filename="foto-instrumentu" />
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

export const ToolPhotoList = () => (
  <List
    pagination={<ListPagination />}
    actions={<ToolPhotoListActions />}
    title={tr("ToolPhotoList.foto_instrumentu")}
  >
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <ThumbField kind="toolPhoto" source="toolId" size={56} label={tr("columns.photo")} sortable={false} />
      <ReferenceField
        source="toolId"
        reference="tools"
        sortable={false}
        label={tr("ToolPhotoList.instrument")}
        link="edit"
      >
        <TextField source="serialNumber" />
      </ReferenceField>
      <TableDateField source="uploadDate" label={tr("ToolPhotoList.zavantazheno")} />
      <ReferenceField
        source="photoTypeId"
        reference="photo-types"
        sortable={false}
        label={tr("ToolPhotoList.typ_foto")}
        link={false}
        emptyText="—"
      >
        <TextField source="title" />
      </ReferenceField>
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
