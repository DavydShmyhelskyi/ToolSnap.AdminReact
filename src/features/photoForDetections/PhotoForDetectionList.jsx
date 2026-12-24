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
import { dateLocale, tr } from "../../i18n";
import { COL, dateTime } from "../../components/tableTokens";
import { SessionSummary, SubjectName, WorkerName } from "../photoSessions/SessionFields";
import { RowDeleteButton } from "../../components/RowButtons";
import { ThumbField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";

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
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

export const PhotoForDetectionList = () => (
  <List
    pagination={<ListPagination />}
    actions={<PhotoForDetectionListActions />}
    title={tr("PhotoForDetectionList.foto_dlia_rozpiznavannia")}
  >
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <ThumbField
        kind="sessionPhoto"
        source="photoSessionId"
        size={56}
        label={tr("columns.photo")}
        sortable={false}
      />
      <ReferenceField
        source="photoSessionId"
        reference="photo-sessions"
        sortable={false}
        label={tr("PhotoForDetectionList.sesiia_ziomky")}
        link={false}
        {...COL.fit}
      >
        <SessionSummary />
      </ReferenceField>
      <ReferenceField
        source="photoSessionId"
        reference="photo-sessions"
        sortable={false}
        label={tr("sessions.worker")}
        link={false}
      >
        <WorkerName />
      </ReferenceField>
      <ReferenceField
        source="photoSessionId"
        reference="photo-sessions"
        sortable={false}
        label={tr("sessions.subject")}
        link={false}
      >
        <SubjectName />
      </ReferenceField>
      <DateField
        source="uploadDate"
        label={tr("PhotoForDetectionList.zavantazheno")}
        {...dateTime(dateLocale())}
      />
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
