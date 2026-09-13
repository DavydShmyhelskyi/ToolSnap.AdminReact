import { useState } from "react";
import {
  Show,
  TabbedShowLayout,
  TextField,
  DateField,
  ReferenceField,
  TopToolbar,
  useRecordContext,
  useGetList,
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
import { AssignmentStateField, LiabilityStatusField, StatusChip } from "../../components/StatusChips";
import { hasAccess } from "../../utils/roles";

// Сервер не має PUT /tool-assignments/{id}: видача створюється й повертається
// у застосунку працівника. Єдина дія адміністратора — термін повернення
// (PATCH /tool-assignments/{id}/due), тому екран зроблено як перегляд.
const SetDueDialog = ({ record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [value, setValue] = useState(
    record?.dueAt ? new Date(record.dueAt).toISOString().slice(0, 16) : ""
  );
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`tool-assignments/${record.id}/due`, {
        dueAt: value ? new Date(value).toISOString() : null,
      });
      notify("Термін повернення оновлено", { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || "Не вдалося оновити термін", { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Термін повернення</DialogTitle>
      <DialogContent>
        <MuiTextField
          type="datetime-local"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          size="small"
          fullWidth
          sx={{ mt: 1 }}
          helperText="Порожнє значення прибирає термін"
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Скасувати
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy}>
          Зберегти
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const AssignmentActions = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const [open, setOpen] = useState(false);

  if (!record) return null;
  if (!hasAccess(permissions, "catalog")) return <TopToolbar />;

  return (
    <TopToolbar>
      <Button
        size="small"
        startIcon={<EventRoundedIcon />}
        onClick={() => setOpen(true)}
        disabled={Boolean(record.returnedAt)}
      >
        Термін повернення
      </Button>
      {open && <SetDueDialog record={record} onClose={() => setOpen(false)} />}
    </TopToolbar>
  );
};

// Матеріальна відповідальність по цій видачі (включно з приміткою, яку
// залишив працівник при поверненні з пошкодженням).
const LiabilityPanel = () => {
  const record = useRecordContext();
  const { data, isLoading } = useGetList(
    "tool-valuations/liabilities",
    { pagination: { page: 1, perPage: 1000 } },
    { enabled: Boolean(record?.id) }
  );

  if (!record) return null;
  if (isLoading) return <Typography variant="body2">Завантаження…</Typography>;

  const liabilities = (data ?? []).filter((l) => l.toolAssignmentId === record.id);

  if (liabilities.length === 0) {
    return <Alert severity="info">Записів матеріальної відповідальності немає.</Alert>;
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
            {liability.isDebt && <StatusChip label="Непогашений борг" color="error" />}
          </Box>

          <Typography variant="body2">
            Вартість на момент видачі: <b>{liability.priceAtAssignment} ₴</b>
          </Typography>

          {liability.compensationAmount != null && (
            <Typography variant="body2">
              До відшкодування: <b>{liability.compensationAmount} ₴</b>
            </Typography>
          )}

          {liability.note && (
            <Typography variant="body2" color="text.secondary">
              Примітка: {liability.note}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
};

export const ToolAssignmentShow = () => (
  <Show actions={<AssignmentActions />} title="Видача інструмента">
    <TabbedShowLayout>
      <TabbedShowLayout.Tab label="Головне">
        <AssignmentStateField label="Стан" />

        <ReferenceField source="toolId" reference="tools" label="Інструмент" link="edit">
          <TextField source="serialNumber" />
        </ReferenceField>

        <ReferenceField source="userId" reference="users" label="Працівник" link={false}>
          <TextField source="fullName" />
        </ReferenceField>

        <DateField source="takenAt" label="Видано" showTime />
        <DateField source="dueAt" label="Повернути до" showTime emptyText="без терміну" />
        <DateField source="returnedAt" label="Повернуто" showTime emptyText="ще на руках" />
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label="Локації">
        <ReferenceField source="takenLocationId" reference="locations" label="Локація видачі" link={false}>
          <TextField source="name" />
        </ReferenceField>

        <ReferenceField
          source="returnedLocationId"
          reference="locations"
          label="Локація повернення"
          link={false}
          emptyText="—"
        >
          <TextField source="name" />
        </ReferenceField>
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label="Відповідальність">
        <LiabilityPanel />
      </TabbedShowLayout.Tab>

      <TabbedShowLayout.Tab label="Розпізнавання">
        <TextField source="takenDetectedToolId" label="Детекція при видачі" />
        <TextField source="returnedDetectedToolId" label="Детекція при поверненні" emptyText="—" />
      </TabbedShowLayout.Tab>
    </TabbedShowLayout>
  </Show>
);
