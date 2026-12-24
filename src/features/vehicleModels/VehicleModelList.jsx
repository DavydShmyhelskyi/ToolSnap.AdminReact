import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  ReferenceInput,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { useDictionaryRowClick } from "../../components/dictionaryRow";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const VehicleModelListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleModelList.dodaty_model")} />
    <ExportButton filename="modeli-tehniky" />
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

const GenericFlagField = () => {
  const record = useRecordContext();
  if (!record?.isGeneric) return null;
  return <StatusChip label={tr("VehicleModelList.sluzhbova")} color="default" variant="outlined" />;
};
GenericFlagField.defaultProps = { label: "" };

const filters = [
  <SearchInput source="q" alwaysOn placeholder={tr("VehicleModelList.poshuk_modeli")} key="q" />,
  <ReferenceInput
    source="vehicleCategoryId"
    reference="vehicle-categories"
    label={tr("VehicleModelList.katehoriia")}
    key="cat"
    alwaysOn
  >
    <SearchSelect
      optionText="title"
      label={tr("VehicleModelList.katehoriia")}
      emptyText={tr("VehicleModelList.usi_katehorii")}
    />
  </ReferenceInput>,
  <ReferenceInput
    source="vehicleBrandId"
    reference="vehicle-brands"
    label={tr("VehicleModelList.brend")}
    key="brand"
    alwaysOn
  >
    <SearchSelect
      optionText="title"
      label={tr("VehicleModelList.brend")}
      emptyText={tr("VehicleModelList.usi_brendy")}
    />
  </ReferenceInput>,
];

export const VehicleModelList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleModelListActions />}
    filters={filters}
    title={tr("VehicleModelList.modeli_tekhniky")}
  >
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("VehicleModelList.model")} />

      <ReferenceField
        source="vehicleBrandId"
        reference="vehicle-brands"
        sortable={false}
        label={tr("VehicleModelList.brend")}
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      <ReferenceField
        source="vehicleCategoryId"
        reference="vehicle-categories"
        sortable={false}
        label={tr("VehicleModelList.katehoriia")}
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      <GenericFlagField label={<HiddenLabel id="marks" />} />

      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
