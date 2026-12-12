import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
  AutocompleteInput,
} from "react-admin";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";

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
  <ReferenceInput source="toolTypeId" reference="tool-types" label="Тип" key="type" alwaysOn>
    <AutocompleteInput
      optionText="title"
      label="Тип"
      emptyText="Усі типи"
      noOptionsText="Нічого не знайдено"
    />
  </ReferenceInput>,
  <ReferenceInput source="toolSubtypeId" reference="tool-subtypes" label="Підтип" key="subtype" alwaysOn>
    <SelectInput optionText="title" label="Підтип" emptyText="Усі підтипи" />
  </ReferenceInput>,
  <ReferenceInput source="brandId" reference="brands" label="Бренд" key="brand" alwaysOn>
    <SelectInput optionText="title" label="Бренд" emptyText="Усі бренди" />
  </ReferenceInput>,
];

export const ModelList = () => (
  <List pagination={<ListPagination />} actions={<ModelListActions />} filters={modelFilters} title="Моделі">
    <Datagrid rowClick={(id, resource, record) => (record.isSystem ? false : "edit")} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Модель" />

      <ReferenceField source="brandId" reference="brands" label="Бренд" link={false}>
        <TextField source="title" />
      </ReferenceField>

      <ReferenceField source="toolTypeId" reference="tool-types" label="Тип" link={false}>
        <TextField source="title" />
      </ReferenceField>

      {/* Підтип — чим працює: електричний / бензиновий / ручний. */}
      <ReferenceField
        source="toolSubtypeId"
        reference="tool-subtypes"
        label="Підтип"
        link={false}
        emptyText="—"
      >
        <TextField source="title" />
      </ReferenceField>

      <GenericFlagField />

      <CompanyEntryButtons />
    </Datagrid>
  </List>
);
