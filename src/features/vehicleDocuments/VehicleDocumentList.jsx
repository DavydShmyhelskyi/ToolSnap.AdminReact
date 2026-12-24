import {
  List,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  CreateButton,
  useRecordContext,
  useListContext,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { RowEditButton, RowDeleteButton } from "../../components/RowButtons";
import { HiddenLabel } from "../../components/ColumnLabel";

const Actions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleDocumentList.dodaty_dokument")} />
    <ExportButton filename="dokumenty-tehniky" />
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

// Строк дії - головне, заради чого ці записи ведуть.
const ValidityField = () => {
  const record = useRecordContext();
  const now = useNow();

  if (!record?.validTo)
    return <StatusChip label={tr("VehicleDocumentList.bez_stroku")} color="default" variant="outlined" />;

  // Останній день строку ще чинний: рахуємо до його кінця.
  const days = Math.floor((new Date(record.validTo).setHours(24, 0, 0, 0) - now) / 86_400_000);

  if (days < 0) return <StatusChip label={tr("VehicleDocumentList.prostrocheno")} color="error" />;
  if (days <= 30)
    return <StatusChip label={tr("VehicleDocumentList.splyvaie_za_dn", { days })} color="warning" />;
  return <StatusChip label={tr("VehicleDocumentList.chynnyi")} color="success" />;
};
ValidityField.defaultProps = { label: tr("VehicleDocumentList.strok_dii") };

const filters = [
  <ReferenceInput
    source="vehicleId"
    reference="vehicles"
    label={tr("VehicleDocumentList.tekhnika")}
    key="vehicle"
    alwaysOn
  >
    <SearchSelect
      optionText="plateNumber"
      label={tr("VehicleDocumentList.tekhnika")}
      emptyText={tr("VehicleDocumentList.usia_tekhnika")}
    />
  </ReferenceInput>,
  <ReferenceInput
    source="vehicleDocumentTypeId"
    reference="vehicle-document-types"
    label={tr("VehicleDocumentList.typ_dokumenta")}
    key="type"
    alwaysOn
  >
    <SelectInput
      optionText="title"
      label={tr("VehicleDocumentList.typ_dokumenta")}
      emptyText={tr("VehicleDocumentList.usi_typy")}
    />
  </ReferenceInput>,
];

export const VehicleDocumentList = () => (
  <List
    pagination={<ListPagination />}
    actions={<Actions />}
    filters={filters}
    sort={{ field: "validTo", order: "ASC" }}
    title={tr("VehicleDocumentList.dokumenty_tekhniky")}
  >
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />

      <ReferenceField
        source="vehicleId"
        reference="vehicles"
        sortable={false}
        label={tr("VehicleDocumentList.tekhnika")}
        link="edit"
      >
        <TextField source="plateNumber" emptyText={tr("VehicleDocumentList.bez_nomera")} />
      </ReferenceField>

      <ReferenceField
        source="vehicleDocumentTypeId"
        reference="vehicle-document-types"
        sortable={false}
        label={tr("VehicleDocumentList.typ")}
        link={false}
      >
        <TextField source="title" />
      </ReferenceField>

      <TextField source="number" label={tr("VehicleDocumentList.nomer")} emptyText="—" />
      <ValidityField label={tr("VehicleDocumentList.strok_dii")} />
      <DateField source="validFrom" label={tr("VehicleDocumentList.diie_z")} emptyText="—" />
      <DateField source="validTo" label={tr("VehicleDocumentList.diie_do")} emptyText="—" />

      <RowEditButton label={<HiddenLabel id="actions" />} />
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </Datagrid>
  </List>
);
