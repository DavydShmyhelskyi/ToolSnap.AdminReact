import {
  List,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { SessionSummary } from "../photoSessions/SessionFields";
import { RowDeleteButton } from "../../components/RowButtons";
import { HiddenLabel } from "../../components/ColumnLabel";

const DetectedToolListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("DetectedToolList.dodaty_rozpiznane")} />
    <ExportButton filename="rozpiznane" />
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

// Модель, у яку зарезолвили детекцію. Якщо це узагальнена («службова») модель —
// конкретну модель ШІ не розпізнав.
const DetectedModelField = () => {
  const record = useRecordContext();
  if (!record) return null;

  if (record.isGenericModel) {
    return (
      <StatusChip label={tr("DetectedToolList.model_ne_rozpiznano")} color="warning" variant="outlined" />
    );
  }

  if (!record.modelId) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  return (
    <ReferenceField source="modelId" reference="models" link={false}>
      <TextField source="title" />
    </ReferenceField>
  );
};
DetectedModelField.defaultProps = { label: tr("DetectedToolList.model") };

// Сира відповідь Gemini до резолву — корисна, коли модель не зматчилась.
const RawDetectionField = () => {
  const record = useRecordContext();
  if (!record) return null;

  const raw = [record.typeText, record.brandText, record.modelText].filter(Boolean).join(" · ");

  return (
    <Typography variant="body2" color="text.secondary">
      {raw || "—"}
    </Typography>
  );
};
RawDetectionField.defaultProps = { label: tr("DetectedToolList.rozpiznano_shi") };

const ConfidenceField = () => {
  const record = useRecordContext();
  if (record?.confidence == null) return null;

  const percent = Math.round(record.confidence * 100);
  const color = percent >= 80 ? "success" : percent >= 50 ? "warning" : "error";

  return <StatusChip label={`${percent}%`} color={color} variant="outlined" />;
};
ConfidenceField.defaultProps = { label: tr("DetectedToolList.vpevnenist") };

const RedFlagField = () => {
  const record = useRecordContext();
  if (!record?.redFlagged) return null;
  return <StatusChip label={tr("DetectedToolList.poshkodzhennia")} color="error" />;
};
RedFlagField.defaultProps = { label: tr("DetectedToolList.poznachka") };

const detectedFilters = [
  <ReferenceInput
    source="photoSessionId"
    reference="photo-sessions"
    perPage={200}
    sort={{ field: "createdAt", order: "DESC" }}
    label={tr("DetectedToolList.sesiia")}
    key="session"
  >
    <SelectInput
      optionText={<SessionSummary />}
      label={tr("DetectedToolList.sesiia_ziomky")}
      emptyText={tr("DetectedToolList.usi_sesii")}
    />
  </ReferenceInput>,
  <SelectInput
    source="isGenericModel"
    label={tr("DetectedToolList.rozpiznavannia")}
    emptyText={tr("DetectedToolList.usi")}
    choices={[
      { id: true, name: tr("DetectedToolList.model_ne_rozpiznano") },
      { id: false, name: tr("DetectedToolList.model_vyznacheno") },
    ]}
    key="generic"
    alwaysOn
  />,
  <SelectInput
    source="redFlagged"
    label={tr("DetectedToolList.poshkodzhennia")}
    emptyText={tr("DetectedToolList.usi")}
    choices={[
      { id: true, name: tr("DetectedToolList.ie_poznachka") },
      { id: false, name: tr("DetectedToolList.bez_poznachky") },
    ]}
    key="red"
    alwaysOn
  />,
];

export const DetectedToolList = () => (
  <List
    pagination={<ListPagination />}
    actions={<DetectedToolListActions />}
    filters={detectedFilters}
    title={tr("DetectedToolList.rozpiznani_instrumenty")}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField label={<HiddenLabel id="number" />} />

      <ReferenceField
        source="toolTypeId"
        reference="tool-types"
        sortable={false}
        label={tr("DetectedToolList.katehoriia")}
        link={false}
        emptyText="—"
      >
        <TextField source="title" />
      </ReferenceField>

      <DetectedModelField label={tr("DetectedToolList.model")} />
      <RawDetectionField label={tr("DetectedToolList.rozpiznano_shi")} />
      <TextField source="serialNumber" label={tr("DetectedToolList.seriinyi_nomer")} emptyText="—" />
      <ConfidenceField label={tr("DetectedToolList.vpevnenist")} />
      <RedFlagField label={tr("DetectedToolList.poznachka")} />

      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
