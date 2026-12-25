import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  FunctionField,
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
import { SearchSelect } from "../../components/SearchSelect";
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
import { FUEL_KIND_LABELS } from "./fuelKinds";
import { canEditHere } from "../developer/company";
import { hasAccess } from "../../utils/roles";

import { AttentionField } from "../../components/Attention";
import { ListPagination } from "../../components/ListPagination";
import { col, dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";
import { ThumbField } from "../../components/Thumb";
import { NarrowCards } from "../../components/NarrowCards";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { formatMoney } from "../../utils/datetime";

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
  Pending: { label: tr("FuelLogList.ochikuie_pidtverdzhennia"), color: "warning" },
  Approved: { label: tr("FuelLogList.pidtverdzheno"), color: "success" },
  Rejected: { label: tr("FuelLogList.vidkhyleno"), color: "error" },
};

const FuelStatusField = () => {
  const record = useRecordContext();
  const preset = FUEL_STATUS[record?.status] ?? { label: record?.status ?? "—", color: "default" };
  return <StatusChip label={preset.label} color={preset.color} />;
};
FuelStatusField.defaultProps = { label: tr("FuelLogList.status") };

// Чек - обовязкова частина заправки, тож показуємо його прямо в діалозі.
const ReceiptDialog = ({ record, onClose }) => (
  <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
    <DialogTitle>{tr("FuelLogList.chek_zapravky")}</DialogTitle>
    <DialogContent>
      <AuthImage
        path={`fuel-logs/${record.id}/receipt`}
        alt={tr("FuelLogList.chek_zapravky_2")}
        height="60vh"
        fit="contain"
      />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{tr("FuelLogList.zakryty")}</Button>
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
      notify(
        action === "approve"
          ? tr("FuelLogList.zapravku_pidtverdzheno")
          : tr("FuelLogList.zapravku_vidkhyleno"),
        { type: "success" },
      );
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || tr("FuelLogList.ne_vdalosia_vykonaty_diiu"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        {action === "approve"
          ? tr("FuelLogList.pidtverdyty_zapravku")
          : tr("FuelLogList.vidkhylyty_zapravku")}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {record.liters} {tr("FuelLogList.l_na_sumu")} {formatMoney(record.amount)}
        </Typography>
        <MuiTextField
          label={tr("FuelLogList.prymitka")}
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
          {tr("FuelLogList.skasuvaty")}
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy}>
          {tr("FuelLogList.pidtverdyty")}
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
  const canReview = hasAccess(permissions, "reports") && canEditHere("fleet.fuel");

  return (
    <>
      <Box sx={{ display: "flex", gap: 0.5 }}>
        <Button
          size="small"
          onClick={() => setDialog("receipt")}
          aria-label={tr("FuelLogList.chek_zapravky")}
          title={tr("FuelLogList.chek_zapravky")}
        >
          <ReceiptLongRoundedIcon fontSize="small" />
        </Button>

        <Button
          size="small"
          color="success"
          disabled={!pending || !canReview}
          onClick={() => setDialog("approve")}
          aria-label={tr("FuelLogList.pidtverdyty_zapravku")}
          title={tr("FuelLogList.pidtverdyty_zapravku")}
        >
          <CheckRoundedIcon fontSize="small" />
        </Button>

        <Button
          size="small"
          color="error"
          disabled={!pending || !canReview}
          onClick={() => setDialog("reject")}
          aria-label={tr("FuelLogList.vidkhylyty_zapravku")}
          title={tr("FuelLogList.vidkhylyty_zapravku")}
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
FuelLogActions.defaultProps = { label: tr("FuelLogList.dii") };

const filters = [
  <SelectInput
    source="status"
    label={tr("FuelLogList.status")}
    emptyText={tr("FuelLogList.usi")}
    choices={Object.entries(FUEL_STATUS).map(([id, preset]) => ({ id, name: preset.label }))}
    key="status"
    alwaysOn
  />,
  <ReferenceInput
    source="vehicleId"
    reference="vehicles"
    label={tr("FuelLogList.tekhnika")}
    key="vehicle"
    alwaysOn
  >
    <SearchSelect
      optionText="plateNumber"
      label={tr("FuelLogList.tekhnika")}
      emptyText={tr("FuelLogList.usia_tekhnika")}
    />
  </ReferenceInput>,
];

export const FuelLogList = () => {
  const narrow = useNarrowScreen();
  return (
    <List
      pagination={<ListPagination />}
      actions={<Actions />}
      filters={filters}
      sort={{ field: "fueledAt", order: "DESC" }}
      title={tr("FuelLogList.zapravky")}
    >
      {narrow ? (
        <NarrowCards
          photo={<ThumbField kind="vehicle" source="vehicleId" />}
          title={
            <ReferenceField source="vehicleId" reference="vehicles" link="show">
              <TextField source="plateNumber" emptyText={tr("FuelLogList.bez_nomera")} />
            </ReferenceField>
          }
          state={<FuelStatusField />}
          actions={<FuelLogActions />}
        >
          <NumberField
            source="amount"
            options={{
              style: "currency",
              currency: "UAH",
              currencyDisplay: "narrowSymbol",
              maximumFractionDigits: 0,
            }}
            locales={dateLocale()}
          />
          {" · "}
          <ReferenceField source="userId" reference="users" link={false}>
            <TextField source="fullName" />
          </ReferenceField>
          {" · "}
          <DateField source="fueledAt" {...dateTime(dateLocale())} />
        </NarrowCards>
      ) : (
        <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
          <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />

          <ReferenceField
            source="vehicleId"
            reference="vehicles"
            sortable={false}
            label={tr("FuelLogList.tekhnika")}
            link="edit"
            {...col("fit", "key")}
          >
            <TextField source="plateNumber" emptyText={tr("FuelLogList.bez_nomera")} />
          </ReferenceField>

          <ReferenceField
            source="userId"
            reference="users"
            sortable={false}
            label={tr("FuelLogList.vodii")}
            link={false}
          >
            <TextField source="fullName" />
          </ReferenceField>

          <FuelStatusField label={tr("FuelLogList.status")} />
          <FunctionField
            source="fuelKind"
            render={(log) => FUEL_KIND_LABELS[log.fuelKind] ?? log.fuelKind}
            label={tr("FuelLogList.palne")}
            {...col("fit", "minor")}
          />
          <NumberField
            source="liters"
            label={tr("FuelLogList.litry")}
            options={{ maximumFractionDigits: 1 }}
          />
          <NumberField
            source="amount"
            label={tr("FuelLogList.suma")}
            options={{ maximumFractionDigits: 0 }}
          />
          <DateField source="fueledAt" label={tr("FuelLogList.zapravleno")} {...dateTime(dateLocale())} />

          <AttentionField subjectType="fuel_log" label={tr("VehicleAssignmentList.poznachky")} />
          <FuelLogActions label={tr("FuelLogList.dii")} />
        </Datagrid>
      )}
    </List>
  );
};
