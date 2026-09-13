import {
  List,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";

const DetectedToolListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати розпізнане" />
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
    return <StatusChip label="Модель не розпізнано" color="warning" variant="outlined" />;
  }

  if (!record.modelId) {
    return (
      <Typography variant="body2" color="text.disabled">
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
DetectedModelField.defaultProps = { label: "Модель" };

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
RawDetectionField.defaultProps = { label: "Розпізнано ШІ" };

const ConfidenceField = () => {
  const record = useRecordContext();
  if (record?.confidence == null) return null;

  const percent = Math.round(record.confidence * 100);
  const color = percent >= 80 ? "success" : percent >= 50 ? "warning" : "error";

  return <StatusChip label={`${percent}%`} color={color} variant="outlined" />;
};
ConfidenceField.defaultProps = { label: "Впевненість" };

const RedFlagField = () => {
  const record = useRecordContext();
  if (!record?.redFlagged) return null;
  return <StatusChip label="Пошкодження" color="error" />;
};
RedFlagField.defaultProps = { label: "Позначка" };

const detectedFilters = [
  <ReferenceInput source="photoSessionId" reference="photo-sessions" label="Сесія" key="session">
    <SelectInput optionText="id" label="Сесія зйомки" emptyText="Усі сесії" />
  </ReferenceInput>,
  <SelectInput
    source="isGenericModel"
    label="Розпізнавання"
    emptyText="Усі"
    choices={[
      { id: true, name: "Модель не розпізнано" },
      { id: false, name: "Модель визначено" },
    ]}
    key="generic"
    alwaysOn
  />,
  <SelectInput
    source="redFlagged"
    label="Пошкодження"
    emptyText="Усі"
    choices={[
      { id: true, name: "Є позначка" },
      { id: false, name: "Без позначки" },
    ]}
    key="red"
    alwaysOn
  />,
];

export const DetectedToolList = () => (
  <List pagination={<ListPagination />} actions={<DetectedToolListActions />} filters={detectedFilters} title="Розпізнані інструменти">
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="toolTypeId" reference="tool-types" label="Категорія" link={false} emptyText="—">
        <TextField source="title" />
      </ReferenceField>

      <DetectedModelField label="Модель" />
      <RawDetectionField label="Розпізнано ШІ" />
      <TextField source="serialNumber" label="Серійний номер" emptyText="—" />
      <ConfidenceField label="Впевненість" />
      <RedFlagField label="Позначка" />

      <DeleteButton label="" />
    </Datagrid>
  </List>
);
