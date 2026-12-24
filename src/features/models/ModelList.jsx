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
import { SearchSelect } from "../../components/SearchSelect";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { useDictionaryRowClick } from "../../components/dictionaryRow";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const ModelListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("ModelList.dodaty_model")} />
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
  return <StatusChip label={tr("ModelList.sluzhbova")} color="default" variant="outlined" />;
};
GenericFlagField.defaultProps = { label: "" };

const modelFilters = [
  <SearchInput source="q" alwaysOn placeholder={tr("ModelList.poshuk_modeli")} key="q" />,
  <ReferenceInput source="toolTypeId" reference="tool-types" label={tr("ModelList.typ")} key="type" alwaysOn>
    <AutocompleteInput
      optionText="title"
      label={tr("ModelList.typ")}
      emptyText={tr("ModelList.usi_typy")}
      noOptionsText={tr("ModelList.nichoho_ne_znaideno")}
    />
  </ReferenceInput>,
  <ReferenceInput
    source="toolSubtypeId"
    reference="tool-subtypes"
    label={tr("ModelList.pidtyp")}
    key="subtype"
    alwaysOn
  >
    <SelectInput optionText="title" label={tr("ModelList.pidtyp")} emptyText={tr("ModelList.usi_pidtypy")} />
  </ReferenceInput>,
  <ReferenceInput source="brandId" reference="brands" label={tr("ModelList.brend")} key="brand" alwaysOn>
    <SearchSelect optionText="title" label={tr("ModelList.brend")} emptyText={tr("ModelList.usi_brendy")} />
  </ReferenceInput>,
];

export const ModelList = () => (
  <List
    pagination={<ListPagination />}
    actions={<ModelListActions />}
    filters={modelFilters}
    title={tr("ModelList.modeli")}
  >
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("ModelList.model")} />

      <ReferenceField
        source="brandId"
        reference="brands"
        sortable={false}
        label={tr("ModelList.brend")}
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      <ReferenceField
        source="toolTypeId"
        reference="tool-types"
        sortable={false}
        label={tr("ModelList.typ")}
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      {/* Підтип — чим працює: електричний / бензиновий / ручний. */}
      <ReferenceField
        source="toolSubtypeId"
        reference="tool-subtypes"
        sortable={false}
        label={tr("ModelList.pidtyp")}
        link={false}
        emptyText="—"
      >
        <TextField source="title" />
      </ReferenceField>

      <GenericFlagField label={<HiddenLabel id="marks" />} />

      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
