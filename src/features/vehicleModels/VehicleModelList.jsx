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
} from "react-admin";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";

const VehicleModelListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати модель" />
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
  return <StatusChip label="Службова" color="default" variant="outlined" />;
};
GenericFlagField.defaultProps = { label: "" };

const filters = [
  <SearchInput source="q" alwaysOn placeholder="Пошук моделі" key="q" />,
  <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories" label="Категорія" key="cat" alwaysOn>
    <SelectInput optionText="title" label="Категорія" emptyText="Усі категорії" />
  </ReferenceInput>,
  <ReferenceInput source="vehicleBrandId" reference="vehicle-brands" label="Бренд" key="brand" alwaysOn>
    <SelectInput optionText="title" label="Бренд" emptyText="Усі бренди" />
  </ReferenceInput>,
];

export const VehicleModelList = () => (
  <List pagination={<ListPagination />} actions={<VehicleModelListActions />} filters={filters} title="Моделі техніки">
    <Datagrid rowClick={(id, resource, record) => (record.isSystem ? false : "edit")} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Модель" />

      <ReferenceField source="vehicleBrandId" reference="vehicle-brands" label="Бренд" link={false}>
        <TextField source="title" />
      </ReferenceField>

      <ReferenceField source="vehicleCategoryId" reference="vehicle-categories" label="Категорія" link={false}>
        <TextField source="title" />
      </ReferenceField>

      <GenericFlagField />

      <CompanyEntryButtons />
    </Datagrid>
  </List>
);
