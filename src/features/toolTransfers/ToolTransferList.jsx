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
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { TableDateField } from "../../components/TableDateField";
import { TransferStatusField, TRANSFER_STATUS_CHOICES } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

// Передачі ініціюють працівники з мобільного застосунку (POST /tool-transfers),
// тому в панелі це журнал: хто → кому → коли → чим закінчилось.
const ToolTransferListActions = () => (
  <TopToolbar>
    <ExportButton filename="peredachi" />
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

// Інструмент сервер віддає через призначення, тож toolId може бути порожнім,
// якщо призначення не підвантажилось.
const TransferToolField = () => {
  const record = useRecordContext();
  if (!record?.toolId) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  return (
    <ReferenceField source="toolId" reference="tools" link="edit">
      <TextField source="serialNumber" />
    </ReferenceField>
  );
};
TransferToolField.defaultProps = { label: tr("ToolTransferList.instrument") };

const transferFilters = [
  <SelectInput
    source="attention"
    label={tr("ToolTransferList.potrebuie_uvahy")}
    choices={[{ id: "yes", name: tr("ToolTransferList.lyshe_z_poznachkamy") }]}
    emptyText={tr("ToolTransferList.usi")}
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="status"
    label={tr("ToolTransferList.status")}
    choices={TRANSFER_STATUS_CHOICES}
    emptyText={tr("ToolTransferList.usi_statusy")}
    key="status"
    alwaysOn
  />,
  <ReferenceInput source="fromUserId" reference="users" label={tr("ToolTransferList.vid_koho")} key="from">
    <SearchSelect
      optionText="fullName"
      label={tr("ToolTransferList.vid_koho")}
      emptyText={tr("ToolTransferList.bud_khto")}
    />
  </ReferenceInput>,
  <ReferenceInput source="toUserId" reference="users" label={tr("ToolTransferList.komu")} key="to">
    <SearchSelect
      optionText="fullName"
      label={tr("ToolTransferList.komu")}
      emptyText={tr("ToolTransferList.bud_khto")}
    />
  </ReferenceInput>,
];

export const ToolTransferList = () => (
  <List
    pagination={<ListPagination />}
    actions={<ToolTransferListActions />}
    filters={transferFilters}
    sort={{ field: "initiatedAt", order: "DESC" }}
    title={tr("ToolTransferList.peredachi_instrumentu")}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TransferToolField label={tr("ToolTransferList.instrument")} />

      <ReferenceField
        source="fromUserId"
        reference="users"
        sortable={false}
        label={tr("ToolTransferList.vid_koho")}
        link={false}
      >
        <TextField source="fullName" />
      </ReferenceField>

      <ReferenceField
        source="toUserId"
        reference="users"
        sortable={false}
        label={tr("ToolTransferList.komu")}
        link={false}
      >
        <TextField source="fullName" />
      </ReferenceField>

      <TransferStatusField source="status" label={tr("ToolTransferList.status")} />
      <TableDateField source="initiatedAt" label={tr("ToolTransferList.initsiiovano")} />
      <TableDateField source="respondedAt" label={tr("ToolTransferList.vidpovid")} emptyText="—" />
      <AttentionField subjectType="tool_transfer" label={tr("ToolTransferList.poznachky")} />
    </Datagrid>
  </List>
);
