import {
  List,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  EditButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { Fade } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { VehicleStatusChipField } from "../../components/VehicleFields";
import { VehicleAvailabilityField, VehicleDriverField } from "../../components/VehicleFields";
import { ViewModeToggle } from "../../components/ViewModeToggle";
import { CardGrid } from "../../components/cards/CardGrid";
import { VehicleCard } from "../../components/cards/VehicleCard";
import { useViewMode, VIEW_CARDS } from "../../hooks/useViewMode";

import { ListPagination } from "../../components/ListPagination";
import { COL } from "../../components/tableTokens";
import { TruncatedTextField } from "../../components/TableColumns";

const VehicleListActions = ({ view, onViewChange }) => (
  <TopToolbar>
    <CreateButton label="Додати техніку" />
    <ExportButton filename="tehnika" />
    <ViewModeToggle value={view} onChange={onViewChange} />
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

const filters = [
  <SearchInput source="q" alwaysOn placeholder="Номер або VIN" key="q" />,
  <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories" label="Категорія" key="cat" alwaysOn>
    <SelectInput optionText="title" label="Категорія" emptyText="Усі категорії" />
  </ReferenceInput>,
  <ReferenceInput source="vehicleStatusId" reference="vehicle-statuses" label="Статус" key="status" alwaysOn>
    <SelectInput optionText="title" label="Статус" emptyText="Усі статуси" />
  </ReferenceInput>,
];

const VehicleDatagrid = () => (
  <Datagrid rowClick="show" bulkActionButtons={false} size="small">
    <RowNumberField {...COL.fit} />
    <TextField source="plateNumber" label="Держномер" emptyText="—" {...COL.fit} />

    <ReferenceField source="vehicleModelId" reference="vehicle-models" label="Модель" link={false} {...COL.growLg}>
      <TruncatedTextField source="title" />
    </ReferenceField>

    <ReferenceField source="vehicleCategoryId" reference="vehicle-categories" label="Категорія" link={false} {...COL.grow}>
      <TruncatedTextField source="title" />
    </ReferenceField>

    <VehicleStatusChipField source="vehicleStatusId" label="Статус" {...COL.fit} />
    <VehicleAvailabilityField label="Закріплення" {...COL.fit} />
    <VehicleDriverField label="Водій" {...COL.grow} />

    <NumberField source="price" label="Вартість, ₴" options={{ maximumFractionDigits: 0 }} {...COL.num} />

    <EditButton label="" {...COL.fit} />
  </Datagrid>
);

export const VehicleList = () => {
  const [view, setView] = useViewMode("vehicles");

  return (
    <List pagination={<ListPagination />}
      actions={<VehicleListActions view={view} onViewChange={setView} />}
      filters={filters}
      sort={{ field: "createdAt", order: "DESC" }}
      title="Техніка"
    >
      <Fade in key={view} timeout={220}>
        <div>{view === VIEW_CARDS ? <CardGrid><VehicleCard /></CardGrid> : <VehicleDatagrid />}</div>
      </Fade>
    </List>
  );
};
