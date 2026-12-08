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
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { USAGE_UNIT_CHOICES, USAGE_UNIT_LABELS } from "./usageUnits";

import { ListPagination } from "../../components/ListPagination";

const VehicleCategoryListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати категорію" />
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
UsageUnitField.defaultProps = { label: "Напрацювання" };

const filters = [
  <SearchInput source="q" alwaysOn placeholder="Пошук категорії" key="q" />,
  <SelectInput
    source="usageUnit"
    label="Напрацювання"
    choices={USAGE_UNIT_CHOICES}
    emptyText="Усі"
    key="unit"
    alwaysOn
  />,
];

export const VehicleCategoryList = () => (
  <List pagination={<ListPagination />} actions={<VehicleCategoryListActions />} filters={filters} title="Категорії техніки">
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      Дорожня техніка міряється кілометрами, спецтехніка — мотогодинами,
      причепи не міряються взагалі.
    </AutoHideAlert>
    <Datagrid rowClick={(id, resource, record) => (record.isSystem ? false : "edit")} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Категорія" />
      <UsageUnitField label="Напрацювання" />
      <CompanyEntryButtons />
    </Datagrid>
  </List>
);
