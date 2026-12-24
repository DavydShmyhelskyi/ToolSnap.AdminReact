import {
  List,
  SimpleList,
  Datagrid,
  TextField,
  NumberField,
  BooleanField,
  ReferenceField,
  DateField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { ExportButton } from "../../components/ExportButton";
import { LocationMap } from "./LocationMap";

import { ListPagination } from "../../components/ListPagination";
import { col, dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { RowEditButton, RowDeleteButton } from "../../components/RowButtons";
import { HiddenLabel } from "../../components/ColumnLabel";

const LocationListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("LocationList.dodaty_lokatsiiu")} />
    <ExportButton filename="lokacii" />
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

// Телефон: стовпчик замість широкої таблиці (U7).
const LocationSimpleList = () => (
  <SimpleList
    linkType="edit"
    primaryText={(record) => record.name}
    secondaryText={(record) => record.address || "—"}
    tertiaryText={(record) => (record.isActive ? tr("LocationList.aktyvna") : tr("LocationList.vymknena"))}
  />
);

export const LocationList = () => {
  const narrow = useNarrowScreen();
  return (
    <List
      pagination={<ListPagination />}
      actions={<LocationListActions />}
      title={tr("LocationList.lokatsii")}
    >
      <LocationMap />
      {narrow ? (
        <LocationSimpleList />
      ) : (
        <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
          <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />
          <TextField source="name" label={tr("LocationList.nazva")} {...col("key")} />
          <ReferenceField
            source="locationTypeId"
            reference="location-types"
            sortable={false}
            label={tr("LocationList.typ")}
            link={false}
          >
            <TextField source="title" />
          </ReferenceField>
          <TextField source="address" label={tr("LocationList.adresa")} emptyText="—" />
          <NumberField source="latitude" label={tr("LocationList.shyrota")} {...col("num", "minor")} />
          <NumberField source="longitude" label={tr("LocationList.dovhota")} {...col("num", "minor")} />
          <BooleanField source="isActive" label={tr("LocationList.aktyvna")} />
          <DateField
            source="createdAt"
            label={tr("LocationList.stvoreno")}
            {...dateTime(dateLocale())}
            {...col("fit", "minor")}
          />
          <RowEditButton label={<HiddenLabel id="actions" />} />
          <RowDeleteButton label={<HiddenLabel id="actions" />} />
        </Datagrid>
      )}
    </List>
  );
};
