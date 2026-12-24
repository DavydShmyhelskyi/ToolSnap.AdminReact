import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  useRecordContext,
  useListContext,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { ExportButton } from "../../components/ExportButton";
import { TableDateField } from "../../components/TableDateField";
import { TransferStatusField, TRANSFER_STATUS_CHOICES } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

// Журнал передач техніки між водіями: ініціює водій у застосунку.
const VehicleTransferListActions = () => (
  <TopToolbar>
    <ExportButton filename="peredachi-tehniky" />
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
  <SelectInput
    source="attention"
    label={tr("VehicleTransferList.potrebuie_uvahy")}
    choices={[{ id: "yes", name: tr("VehicleTransferList.lyshe_z_poznachkamy") }]}
    emptyText={tr("VehicleTransferList.usi")}
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="status"
    label={tr("VehicleTransferList.status")}
    choices={TRANSFER_STATUS_CHOICES}
    emptyText={tr("VehicleTransferList.usi_statusy")}
    key="status"
    alwaysOn
  />,
  <ReferenceInput source="toUserId" reference="users" label={tr("VehicleTransferList.komu")} key="to">
    <SearchSelect
      optionText="fullName"
      label={tr("VehicleTransferList.komu")}
      emptyText={tr("VehicleTransferList.bud_khto")}
    />
  </ReferenceInput>,
];

export const VehicleTransferList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleTransferListActions />}
    filters={filters}
    sort={{ field: "initiatedAt", order: "DESC" }}
    title={tr("VehicleTransferList.peredachi_tekhniky")}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField label={<HiddenLabel id="number" />} />

      <ReferenceField
        source="vehicleId"
        reference="vehicles"
        sortable={false}
        label={tr("VehicleTransferList.tekhnika")}
        link="edit"
        emptyText="—"
      >
        <TextField source="plateNumber" emptyText={tr("VehicleTransferList.bez_nomera")} />
      </ReferenceField>

      <ReferenceField
        source="fromUserId"
        reference="users"
        sortable={false}
        label={tr("VehicleTransferList.vid_koho")}
        link={false}
      >
        <TextField source="fullName" />
      </ReferenceField>

      <ReferenceField
        source="toUserId"
        reference="users"
        sortable={false}
        label={tr("VehicleTransferList.komu")}
        link={false}
      >
        <TextField source="fullName" />
      </ReferenceField>

      <TransferStatusField source="status" label={tr("VehicleTransferList.status")} />
      <TableDateField source="initiatedAt" label={tr("VehicleTransferList.initsiiovano")} />
      <TableDateField source="respondedAt" label={tr("VehicleTransferList.vidpovid")} emptyText="—" />
      <AttentionField subjectType="vehicle_transfer" label={tr("VehicleTransferList.poznachky")} />
    </Datagrid>
  </List>
);
