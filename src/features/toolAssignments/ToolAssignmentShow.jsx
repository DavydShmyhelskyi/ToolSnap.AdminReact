import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Show,
  TabbedShowLayout,
  TextField,
  DateField,
  ReferenceField,
  TopToolbar,
  useRecordContext,
  useDataProvider,
  useNotify,
  useRefresh,
  usePermissions,
} from "react-admin";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField as MuiTextField,
  Typography,
} from "@mui/material";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import { AssignmentStateField, LiabilityStatusField, StatusChip } from "../../components/StatusChips";
import { canEditHere } from "../developer/company";
import { hasAccess } from "../../utils/roles";
import { AttentionPanel } from "../../components/Attention";
import { toLocalInput, formatMoment, formatMoney } from "../../utils/datetime";
import { QueryState } from "../../components/QueryState";
import { dateLocale, tr } from "../../i18n";
import { dateTime } from "../../components/tableTokens";

// Сервер не має PUT /tool-assignments/{id}: видача створюється й повертається
// у застосунку працівника. Єдина дія адміністратора — термін повернення
// (PATCH /tool-assignments/{id}/due), тому екран зроблено як перегляд.
const SetDueDialog = ({ record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [value, setValue] = useState(() => toLocalInput(record?.dueAt));
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`tool-assignments/${record.id}/due`, {
        dueAt: value ? new Date(value).toISOString() : null,
      });
      notify(tr("ToolAssignmentShow.termin_povernennia_onovleno"), { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || tr("ToolAssignmentShow.ne_vdalosia_onovyty_termin"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("ToolAssignmentShow.termin_povernennia")}</DialogTitle>
      <DialogContent>
        <MuiTextField
          type="datetime-local"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          size="small"
          fullWidth
          sx={{ mt: 1 }}
          helperText={tr("ToolAssignmentShow.porozhnie_znachennia_prybyraie_termin")}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {tr("ToolAssignmentShow.skasuvaty")}
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy}>
          {tr("ToolAssignmentShow.zberehty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Помилкову видачу не видаляють, а скасовують: причина обов'язкова, запис лишається в історії.
const CancelDialog = ({ record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`tool-assignments/${record.id}/cancel`, { reason: reason.trim() });
      notify(tr("ToolAssignmentShow.vydachu_skasovano"), { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || tr("ToolAssignmentShow.ne_vdalosia_skasuvaty_vydachu"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("ToolAssignmentShow.skasuvaty_vydachu")}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          {tr("ToolAssignmentShow.instrument_stane_vilnym_vidpovidalnist")}
        </Typography>
        <MuiTextField
          label={tr("ToolAssignmentShow.prychyna")}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
          fullWidth
          multiline
          minRows={2}
          slotProps={{ htmlInput: { maxLength: 1000 } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {tr("ToolAssignmentShow.ne_skasovuvaty")}
        </Button>
        <Button onClick={submit} variant="contained" color="error" disabled={busy || !reason.trim()}>
          {tr("ToolAssignmentShow.skasuvaty_vydachu")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const AssignmentActions = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!record) return null;
  if (!hasAccess(permissions, "catalog") || !canEditHere("tools.assignments")) return <TopToolbar />;

  return (
    <TopToolbar>
      <Button
        size="small"
        startIcon={<EventRoundedIcon />}
        onClick={() => setOpen(true)}
        disabled={Boolean(record.returnedAt)}
      >
        {tr("ToolAssignmentShow.termin_povernennia")}
      </Button>
      {open && <SetDueDialog record={record} onClose={() => setOpen(false)} />}
      <Button
        size="small"
        color="error"
        startIcon={<CancelRoundedIcon />}
        onClick={() => setCancelling(true)}
        disabled={Boolean(record.returnedAt)}
      >
        {tr("ToolAssignmentShow.skasuvaty_vydachu")}
      </Button>
      {cancelling && <CancelDialog record={record} onClose={() => setCancelling(false)} />}
    </TopToolbar>
  );
};

const AssignmentFlags = () => {
  const record = useRecordContext();
  return record ? <AttentionPanel subjectType="tool_assignment" subjectId={record.id} /> : null;
};

const CancelledInfo = () => {
  const record = useRecordContext();
  if (!record?.cancelledAt) return <Typography variant="body2">—</Typography>;
  return (
    <Box>
      <Typography variant="body2">
        {tr("ToolAssignmentShow.skasovano")} {formatMoment(record.cancelledAt)}
      </Typography>
      <ReferenceField source="cancelledByUserId" reference="users" link={false}>
        <TextField source="fullName" />
      </ReferenceField>
      <Typography variant="body2">
        {tr("ToolAssignmentShow.prychyna_2")} {record.cancelReason}
      </Typography>
    </Box>
  );
};

// Матеріальна відповідальність по цій видачі (включно з приміткою, яку
// залишив працівник при поверненні з пошкодженням).
export const LiabilityPanel = () => {
  const record = useRecordContext();
  const dataProvider = useDataProvider();
  // Лише борги цього інструмента: у загальному списку давніша видача не потрапила б у межу, і борг здавався б відсутнім.
  const list = useQuery({
    queryKey: ["liabilities", record?.toolId],
    queryFn: () => dataProvider.getResource(`tool-valuations/liabilities/tool/${record.toolId}`),
    enabled: Boolean(record?.toolId),
  });

  if (!record) return null;
  const { data } = list;
  if (!data) return <QueryState query={list} />;

  const liabilities = (data ?? []).filter((l) => l.toolAssignmentId === record.id);

  if (liabilities.length === 0) {
    return (
      <Alert severity="info">{tr("ToolAssignmentShow.zapysiv_materialnoi_vidpovidalnosti_nemaie")}</Alert>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      {liabilities.map((liability) => (
        <Box
          key={liability.id}
          sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1, display: "grid", gap: 0.75 }}
        >
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <LiabilityStatusField source="status" record={liability} />
            {liability.isDebt && (
              <StatusChip label={tr("ToolAssignmentShow.nepohashenyi_borh")} color="error" />
            )}
          </Box>

          <Typography variant="body2">
            {tr("ToolAssignmentShow.vartist_na_moment_vydachi")}{" "}
            <b>{formatMoney(liability.priceAtAssignment)}</b>
          </Typography>

          {liability.compensationAmount != null && (
            <Typography variant="body2">
              {tr("ToolAssignmentShow.do_vidshkoduvannia")} <b>{formatMoney(liability.compensationAmount)}</b>
            </Typography>
          )}

          {liability.note && (
            <Typography variant="body2" color="text.secondary">
              {tr("ToolAssignmentShow.prymitka")} {liability.note}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
};

export const ToolAssignmentShow = () => (
  <Show actions={<AssignmentActions />} title={tr("ToolAssignmentShow.vydacha_instrumenta")}>
    <TabbedShowLayout>
      <TabbedShowLayout.Tab label={tr("ToolAssignmentShow.holovne")}>
        <AssignmentStateField label={tr("ToolAssignmentShow.stan")} />

        <ReferenceField
          source="toolId"
          reference="tools"
          label={tr("ToolAssignmentShow.instrument")}
          link="edit"
        >
          <TextField source="serialNumber" />
        </ReferenceField>

        <ReferenceField
          source="userId"
          reference="users"
          label={tr("ToolAssignmentShow.pratsivnyk")}
          link={false}
        >
          <TextField source="fullName" />
        </ReferenceField>

        <DateField source="takenAt" label={tr("ToolAssignmentShow.vydano")} {...dateTime(dateLocale())} />
        <DateField
          source="dueAt"
          label={tr("ToolAssignmentShow.povernuty_do")}
          {...dateTime(dateLocale())}
          emptyText={tr("ToolAssignmentShow.bez_terminu")}
        />
        <DateField
          source="returnedAt"
          label={tr("ToolAssignmentShow.povernuto")}
          {...dateTime(dateLocale())}
          emptyText={tr("ToolAssignmentShow.shche_na_rukakh")}
        />
        <CancelledInfo label={tr("ToolAssignmentShow.skasuvannia")} />
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label={tr("ToolAssignmentShow.lokatsii")}>
        <ReferenceField
          source="takenLocationId"
          reference="locations"
          label={tr("ToolAssignmentShow.lokatsiia_vydachi")}
          link={false}
        >
          <TextField source="name" />
        </ReferenceField>

        <ReferenceField
          source="returnedLocationId"
          reference="locations"
          label={tr("ToolAssignmentShow.lokatsiia_povernennia")}
          link={false}
          emptyText="—"
        >
          <TextField source="name" />
        </ReferenceField>
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label={tr("ToolAssignmentShow.poznachky")}>
        <AssignmentFlags />
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label={tr("ToolAssignmentShow.vidpovidalnist")}>
        <LiabilityPanel />
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label={tr("ToolAssignmentShow.rozpiznavannia")}>
        <TextField source="takenDetectedToolId" label={tr("ToolAssignmentShow.detektsiia_pry_vydachi")} />
        <TextField
          source="returnedDetectedToolId"
          label={tr("ToolAssignmentShow.detektsiia_pry_povernenni")}
          emptyText="—"
        />
      </TabbedShowLayout.Tab>
    </TabbedShowLayout>
  </Show>
);
