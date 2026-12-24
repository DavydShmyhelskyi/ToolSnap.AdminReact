import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  SelectInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { useDictionaryRowClick } from "../../components/dictionaryRow";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { USAGE_UNIT_CHOICES, USAGE_UNIT_LABELS } from "./usageUnits";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const VehicleCategoryListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleCategoryList.dodaty_katehoriiu")} />
    <ExportButton filename="kategorii-tehniky" />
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

// Одиниця напрацювання належить категорії, а не окремій машині.
const UsageUnitField = () => {
  const record = useRecordContext();
  if (!record) return null;

  const label = USAGE_UNIT_LABELS[record.usageUnit] ?? record.usageUnit;
  const color =
    record.usageUnit === "Kilometers" ? "info" : record.usageUnit === "EngineHours" ? "warning" : "default";

  return <StatusChip label={label} color={color} variant="outlined" />;
};
UsageUnitField.defaultProps = { label: tr("VehicleCategoryList.napratsiuvannia") };

const filters = [
  <SearchInput source="q" alwaysOn placeholder={tr("VehicleCategoryList.poshuk_katehorii")} key="q" />,
  <SelectInput
    source="usageUnit"
    label={tr("VehicleCategoryList.napratsiuvannia")}
    choices={USAGE_UNIT_CHOICES}
    emptyText={tr("VehicleCategoryList.usi")}
    key="unit"
    alwaysOn
  />,
];

export const VehicleCategoryList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleCategoryListActions />}
    filters={filters}
    title={tr("VehicleCategoryList.katehorii_tekhniky")}
  >
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      {tr("VehicleCategoryList.dorozhnia_tekhnika_miriaietsia_kilometramy")}
    </AutoHideAlert>
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("VehicleCategoryList.katehoriia")} />
      <UsageUnitField label={tr("VehicleCategoryList.napratsiuvannia")} />
      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
