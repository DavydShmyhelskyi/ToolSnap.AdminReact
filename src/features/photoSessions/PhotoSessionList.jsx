import {
  List,
  Datagrid,
  FunctionField,
  NumberField,
  DateField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { dateLocale, tr } from "../../i18n";
import { dateTime } from "../../components/tableTokens";
import { ActionName, SmallId, SubjectName, WorkerName } from "./SessionFields";
import { RowDeleteButton } from "../../components/RowButtons";
import { HiddenLabel } from "../../components/ColumnLabel";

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
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

export const PhotoSessionList = () => (
  <List
    pagination={<ListPagination />}
    actions={<PhotoSessionListActions />}
    sort={{ field: "createdAt", order: "DESC" }}
    title={tr("PhotoSessionList.sesii_ziomky")}
  >
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <FunctionField
        label={tr("sessions.action")}
        render={() => (
          <>
            <ActionName />
            <SmallId />
          </>
        )}
      />
      <WorkerName label={tr("sessions.worker")} />
      <SubjectName label={tr("sessions.subject")} />
      <NumberField source="latitude" label={tr("PhotoSessionList.shyrota")} />
      <NumberField source="longitude" label={tr("PhotoSessionList.dovhota")} />
      <DateField source="createdAt" label={tr("PhotoSessionList.stvoreno")} {...dateTime(dateLocale())} />
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
