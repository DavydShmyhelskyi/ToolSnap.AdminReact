import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  EditButton,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

const ModelListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати модель" />
    <ExportButton filename="modeli" />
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

// Узагальнена модель — службова заглушка для інструментів без розпізнаної
// моделі; її не можна плутати з реальною моделлю каталогу.
const GenericFlagField = () => {
  const record = useRecordContext();
  if (!record?.isGeneric) return null;
  return <StatusChip label="Службова" color="default" variant="outlined" />;
};
GenericFlagField.defaultProps = { label: "" };

const modelFilters = [
  <SearchInput source="q" alwaysOn placeholder="Пошук моделі" key="q" />,
  <ReferenceInput source="toolTypeId" reference="tool-types" label="Категорія" key="type" alwaysOn>
    <SelectInput optionText="title" label="Категорія" emptyText="Усі категорії" />
  </ReferenceInput>,
  <ReferenceInput source="brandId" reference="brands" label="Бренд" key="brand" alwaysOn>
    <SelectInput optionText="title" label="Бренд" emptyText="Усі бренди" />
  </ReferenceInput>,
];

export const ModelList = () => (
  <List actions={<ModelListActions />} filters={modelFilters} title="Моделі">
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Модель" />

      <ReferenceField source="brandId" reference="brands" label="Бренд" link={false}>
        <TextField source="title" />
      </ReferenceField>

      <ReferenceField source="toolTypeId" reference="tool-types" label="Категорія" link={false}>
        <TextField source="title" />
      </ReferenceField>

      <GenericFlagField />

      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
