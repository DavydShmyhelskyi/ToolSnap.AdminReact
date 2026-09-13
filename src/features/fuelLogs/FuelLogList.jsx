import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  useRecordContext,
  useListContext,
  useDataProvider,
  useNotify,
  useRefresh,
  useGetIdentity,
  usePermissions,
} from "react-admin";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField as MuiTextField,
  Typography,
} from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";
import { AuthImage } from "../../components/AuthImage";
import { hasAccess } from "../../utils/roles";

import { ListPagination } from "../../components/ListPagination";

const Actions = () => (
  <TopToolbar>
    <ExportButton filename="zapravky" />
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

const FUEL_STATUS = {
  Pending: { label: "Очікує підтвердження", color: "warning" },
  Approved: { label: "Підтверджено", color: "success" },
  Rejected: { label: "Відхилено", color: "error" },
};

const FuelStatusField = () => {
  const record = useRecordContext();
  const preset = FUEL_STATUS[record?.status] ?? { label: record?.status ?? "—", color: "default" };
  return <StatusChip label={preset.label} color={preset.color} />;
};
FuelStatusField.defaultProps = { label: "Статус" };

// Чек - обовязкова частина заправки, тож показуємо його прямо в діалозі.
const ReceiptDialog = ({ record, onClose }) => (
  <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
    <DialogTitle>Чек заправки</DialogTitle>
    <DialogContent>
      <AuthImage path={`fuel-logs/${record.id}/receipt`} alt="чек заправки" height={420} />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Закрити</Button>
    </DialogActions>
  </Dialog>
);

const ReviewDialog = ({ record, action, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const { identity } = useGetIdentity();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`fuel-logs/${record.id}/${action}`, {
        approvedByUserId: identity?.id,
        note,
      });
      notify(action === "approve" ? "Заправку підтверджено" : "Заправку відхилено", { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || "Не вдалося виконати дію", { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{action === "approve" ? "Підтвердити заправку" : "Відхилити заправку"}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {record.liters} л на суму {record.amount} ₴
        </Typography>
        <MuiTextField
          label="Примітка"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          size="small"
          multiline
          minRows={2}
          fullWidth
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Скасувати
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy}>
          Підтвердити
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const FuelLogActions = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const [dialog, setDialog] = useState(null);

  if (!record) return null;

  const pending = record.status === "Pending";
  const canReview = hasAccess(permissions, "reports");

  return (
    <>
      <Box sx={{ display: "flex", gap: 0.5 }}>
        <Button size="small" onClick={() => setDialog("receipt")}>
          <ReceiptLongRoundedIcon fontSize="small" />
        </Button>

        <Button
          size="small"
          color="success"
          disabled={!pending || !canReview}
          onClick={() => setDialog("approve")}
        >
          <CheckRoundedIcon fontSize="small" />
        </Button>

        <Button
          size="small"
          color="error"
          disabled={!pending || !canReview}
          onClick={() => setDialog("reject")}
        >
          <CloseRoundedIcon fontSize="small" />
        </Button>
      </Box>

      {dialog === "receipt" && <ReceiptDialog record={record} onClose={() => setDialog(null)} />}
      {(dialog === "approve" || dialog === "reject") && (
        <ReviewDialog record={record} action={dialog} onClose={() => setDialog(null)} />
      )}
    </>
  );
};
FuelLogActions.defaultProps = { label: "Дії" };

const filters = [
  <SelectInput
    source="status"
    label="Статус"
    emptyText="Усі"
    choices={Object.entries(FUEL_STATUS).map(([id, preset]) => ({ id, name: preset.label }))}
    key="status"
    alwaysOn
  />,
  <ReferenceInput source="vehicleId" reference="vehicles" label="Техніка" key="vehicle" alwaysOn>
    <SelectInput optionText="plateNumber" label="Техніка" emptyText="Уся техніка" />
  </ReferenceInput>,
];

export const FuelLogList = () => (
  <List pagination={<ListPagination />} actions={<Actions />} filters={filters} sort={{ field: "fueledAt", order: "DESC" }} title="Заправки">
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="vehicleId" reference="vehicles" label="Техніка" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <ReferenceField source="userId" reference="users" label="Водій" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <FuelStatusField label="Статус" />
      <TextField source="fuelKind" label="Пальне" />
      <NumberField source="liters" label="Літри" options={{ maximumFractionDigits: 1 }} />
      <NumberField source="amount" label="Сума, ₴" options={{ maximumFractionDigits: 0 }} />
      <DateField source="fueledAt" label="Заправлено" showTime />

      <FuelLogActions label="Дії" />
    </Datagrid>
  </List>
);
