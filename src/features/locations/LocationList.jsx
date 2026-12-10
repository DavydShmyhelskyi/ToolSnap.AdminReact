import {
  List,
  SimpleList,
  Datagrid,
  TextField,
  NumberField,
  BooleanField,
  ReferenceField,
  DateField,
  EditButton,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { ExportButton } from "../../components/ExportButton";
import { LocationMap } from "./LocationMap";

import { ListPagination } from "../../components/ListPagination";

const LocationListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати локацію" />
    <ExportButton filename="lokacii" />
  </TopToolbar>
);

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex(r => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

// Телефон: стовпчик замість широкої таблиці (U7).
const LocationSimpleList = () => (
  <SimpleList
    linkType="edit"
    primaryText={(record) => record.name}
    secondaryText={(record) => record.address || "—"}
    tertiaryText={(record) => (record.isActive ? "Активна" : "Вимкнена")}
  />
);

export const LocationList = () => {
  const narrow = useNarrowScreen();
  return (
  <List pagination={<ListPagination />} actions={<LocationListActions />} title="Локації">
    <LocationMap />
    {narrow ? <LocationSimpleList /> : (
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="name" label="Назва" />
      <ReferenceField source="locationTypeId" reference="location-types" label="Тип" link={false}>
        <TextField source="title" />
      </ReferenceField>
      <TextField source="address" label="Адреса" emptyText="—" />
      <NumberField source="latitude" label="Широта" />
      <NumberField source="longitude" label="Довгота" />
      <BooleanField source="isActive" label="Активна" />
      <DateField source="createdAt" label="Створено" showTime />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
    )}
  </List>
  );
};
