import {
  InfiniteList,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Fade } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { VehicleStatusChipField } from "../../components/VehicleFields";
import { VehicleAvailabilityField, VehicleDriverField } from "../../components/VehicleFields";
import { ViewModeToggle } from "../../components/ViewModeToggle";
import { CardGrid } from "../../components/cards/CardGrid";
import { VehicleCard } from "../../components/cards/VehicleCard";
import { useViewMode, VIEW_CARDS } from "../../hooks/useViewMode";

import { InfiniteListFooter } from "../../components/LoadMore";
import { COL, col } from "../../components/tableTokens";
import { TruncatedTextField } from "../../components/TableColumns";
import { tr } from "../../i18n";
import { RowEditButton } from "../../components/RowButtons";
import { ThumbField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";

const VehicleListActions = ({ view, onViewChange }) => (
  <TopToolbar>
    <CreateButton label={tr("VehicleList.dodaty_tekhniku")} />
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
  // Номер і VIN на сервері без пробілів: «AA 1247 OP» шукаємо як AA1247OP.
  <SearchInput
    source="q"
    alwaysOn
    parse={(value) => value?.replace(/\s+/g, "")}
    placeholder={tr("VehicleList.nomer_abo_vin")}
    key="q"
  />,
  <ReferenceInput
    source="vehicleCategoryId"
    reference="vehicle-categories"
    label={tr("VehicleList.katehoriia")}
    key="cat"
    alwaysOn
  >
    <SearchSelect
      optionText="title"
      label={tr("VehicleList.katehoriia")}
      emptyText={tr("VehicleList.usi_katehorii")}
    />
  </ReferenceInput>,
  <ReferenceInput
    source="vehicleStatusId"
    reference="vehicle-statuses"
    label={tr("VehicleList.status")}
    key="status"
    alwaysOn
  >
    <SelectInput
      optionText="title"
      label={tr("VehicleList.status")}
      emptyText={tr("VehicleList.usi_statusy")}
    />
  </ReferenceInput>,
];

const VehicleDatagrid = () => (
  <Datagrid rowClick="show" bulkActionButtons={false} size="small">
    <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />
    <ThumbField kind="vehicle" source="id" label={<HiddenLabel id="photo" />} sortable={false} {...COL.fit} />
    <TextField
      source="plateNumber"
      label={tr("VehicleList.derzhnomer")}
      emptyText="—"
      {...col("fit", "key")}
    />

    <ReferenceField
      source="vehicleModelId"
      reference="vehicle-models"
      sortable={false}
      label={tr("VehicleList.model")}
      link={false}
      {...COL.growLg}
    >
      <TruncatedTextField source="title" />
    </ReferenceField>

    <ReferenceField
      source="vehicleCategoryId"
      reference="vehicle-categories"
      sortable={false}
      label={tr("VehicleList.katehoriia")}
      link={false}
      {...col("grow", "minor")}
    >
      <TruncatedTextField source="title" />
    </ReferenceField>

    <VehicleStatusChipField source="vehicleStatusId" label={tr("VehicleList.status")} {...COL.fit} />
    <VehicleAvailabilityField label={tr("VehicleList.zakriplennia")} {...COL.fit} />
    <VehicleDriverField label={tr("VehicleList.vodii")} {...COL.grow} />

    <NumberField
      source="price"
      label={tr("VehicleList.vartist")}
      options={{ maximumFractionDigits: 0 }}
      {...col("num", "minor")}
    />

    <RowEditButton label={<HiddenLabel id="actions" />} {...COL.fit} />
  </Datagrid>
);

export const VehicleList = () => {
  const [view, setView] = useViewMode("vehicles");

  return (
    <InfiniteList
      perPage={50}
      pagination={<InfiniteListFooter />}
      actions={<VehicleListActions view={view} onViewChange={setView} />}
      filters={filters}
      sort={{ field: "createdAt", order: "DESC" }}
      title={tr("VehicleList.tekhnika")}
    >
      <Fade in key={view} timeout={220}>
        <div>
          {view === VIEW_CARDS ? (
            <CardGrid>
              <VehicleCard />
            </CardGrid>
          ) : (
            <VehicleDatagrid />
          )}
        </div>
      </Fade>
    </InfiniteList>
  );
};
