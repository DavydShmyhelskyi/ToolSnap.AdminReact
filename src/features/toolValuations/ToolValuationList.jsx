import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  NumberField,
  DateField,
  ReferenceField,
  SelectInput,
  TopToolbar,
  useRecordContext,
  useListContext,
  useDataProvider,
  useNotify,
  useRefresh,
  usePermissions,
} from "react-admin";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField as MuiTextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import SearchOffRoundedIcon from "@mui/icons-material/SearchOffRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import DeleteSweepRoundedIcon from "@mui/icons-material/DeleteSweepRounded";
import { ExportButton } from "../../components/ExportButton";
import { LiabilityStatusField, LIABILITY_STATUS_CHOICES } from "../../components/StatusChips";
import { hasAccess } from "../../utils/roles";
import { useNow } from "../../utils/useNow";

import { ListPagination } from "../../components/ListPagination";

// Ресурс сервера: GET /tool-valuations/liabilities (+ PATCH-дії життєвого циклу).
// Назва ресурсу react-admin («tool-valuations») лишається короткою для роуту,
// а запити йдуть на вкладений шлях.
export const VALUATIONS_RESOURCE = "tool-valuations/liabilities";

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

// Залишкова вартість = ціна на момент видачі мінус знос (10% за рік володіння,
// але не більше 70%). Це орієнтир для поля «до відшкодування».
const depreciatedValue = (record, now) => {
  if (!record?.priceAtAssignment) return 0;
  const startedAt = record.assignedAt ?? record.createdAt;
  const years = startedAt && now ? (now - new Date(startedAt).getTime()) / 31_536_000_000 : 0;
  const wear = Math.min(0.7, Math.max(0, years) * 0.1);
  return Math.round(record.priceAtAssignment * (1 - wear));
};

const DepreciatedValueField = () => {
  const record = useRecordContext();
  const now = useNow();
  if (!record) return null;
  return <Typography variant="body2">{depreciatedValue(record, now)} ₴</Typography>;
};
DepreciatedValueField.defaultProps = { label: "Оцінка (з урахуванням зносу)" };

// Діалог дії над зобов'язанням: втрачено / пошкоджено / відшкодовано / списано.
const ActionDialog = ({ action, record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const now = useNow();
  const [amount, setAmount] = useState(() => record?.priceAtAssignment ?? 0);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (!action || !record) return null;

  const submit = async () => {
    setBusy(true);
    try {
      const body = action.withAmount
        ? { [action.amountField]: Number(amount), note }
        : { note };

      await dataProvider.patchAction(
        `tool-valuations/liabilities/${record.id}/${action.path}`,
        body
      );

      notify(action.success, { type: "success" });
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
      <DialogTitle>{action.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Ціна на момент видачі: <b>{record.priceAtAssignment} ₴</b>, оцінка з
            урахуванням зносу: <b>{depreciatedValue(record, now)} ₴</b>.
          </Typography>

          {action.withAmount && (
            <MuiTextField
              label="Сума, ₴"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              size="small"
              fullWidth
            />
          )}

          <MuiTextField
            label="Примітка"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            size="small"
            multiline
            minRows={2}
            placeholder="Обставини, місце, хто підтвердив"
            fullWidth
          />
        </Stack>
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

const ACTIONS = {
  lost: {
    path: "lost",
    title: "Позначити втраченим",
    success: "Інструмент позначено як втрачений",
    withAmount: true,
    amountField: "compensationAmount",
    icon: <SearchOffRoundedIcon fontSize="small" />,
  },
  damaged: {
    path: "damaged",
    title: "Позначити пошкодженим",
    success: "Інструмент позначено як пошкоджений",
    withAmount: true,
    amountField: "compensationAmount",
    icon: <ReportProblemRoundedIcon fontSize="small" />,
  },
  compensate: {
    path: "compensate",
    title: "Відшкодовано працівником",
    success: "Зобов'язання закрите як відшкодоване",
    withAmount: true,
    amountField: "amount",
    icon: <PaidRoundedIcon fontSize="small" />,
  },
  "write-off": {
    path: "write-off",
    title: "Списати збиток",
    success: "Збиток списано",
    withAmount: false,
    icon: <DeleteSweepRoundedIcon fontSize="small" />,
  },
};

const LiabilityActions = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const [action, setAction] = useState(null);

  if (!record) return null;

  const isOpen = !record.closedAt;
  const canFinance = hasAccess(permissions, "finance");

  return (
    <>
      <Box sx={{ display: "flex", gap: 0.5 }}>
        <Tooltip title="Втрачено">
          <span>
            <Button
              size="small"
              color="error"
              disabled={!isOpen}
              onClick={() => setAction(ACTIONS.lost)}
            >
              {ACTIONS.lost.icon}
            </Button>
          </span>
        </Tooltip>

        <Tooltip title="Пошкоджено">
          <span>
            <Button
              size="small"
              color="warning"
              disabled={!isOpen}
              onClick={() => setAction(ACTIONS.damaged)}
            >
              {ACTIONS.damaged.icon}
            </Button>
          </span>
        </Tooltip>

        <Tooltip title={canFinance ? "Відшкодовано" : "Доступно лише власнику"}>
          <span>
            <Button
              size="small"
              color="success"
              disabled={!isOpen || !canFinance}
              onClick={() => setAction(ACTIONS.compensate)}
            >
              {ACTIONS.compensate.icon}
            </Button>
          </span>
        </Tooltip>

        <Tooltip title={canFinance ? "Списати" : "Доступно лише власнику"}>
          <span>
            <Button
              size="small"
              disabled={!isOpen || !canFinance}
              onClick={() => setAction(ACTIONS["write-off"])}
            >
              {ACTIONS["write-off"].icon}
            </Button>
          </span>
        </Tooltip>
      </Box>

      <ActionDialog action={action} record={record} onClose={() => setAction(null)} />
    </>
  );
};
LiabilityActions.defaultProps = { label: "Дії" };

const ValuationActions = () => (
  <TopToolbar>
    <ExportButton filename="ocinka-vtrat" />
  </TopToolbar>
);

const valuationFilters = [
  <SelectInput
    source="status"
    label="Статус"
    choices={LIABILITY_STATUS_CHOICES}
    emptyText="Усі статуси"
    key="status"
    alwaysOn
  />,
];

export const ToolValuationList = () => (
  <List pagination={<ListPagination />}
    resource={VALUATIONS_RESOURCE}
    actions={<ValuationActions />}
    filters={valuationFilters}
    sort={{ field: "createdAt", order: "DESC" }}
    title="Оцінка втрат"
    hasCreate={false}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="toolId" reference="tools" label="Інструмент" link="edit" emptyText="—">
        <TextField source="serialNumber" />
      </ReferenceField>

      <ReferenceField source="userId" reference="users" label="Відповідальний" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <LiabilityStatusField source="status" label="Статус" />

      <NumberField
        source="priceAtAssignment"
        label="Ціна при видачі, ₴"
        options={{ maximumFractionDigits: 0 }}
      />
      <DepreciatedValueField label="Оцінка з урахуванням зносу" />
      <NumberField
        source="compensationAmount"
        label="До відшкодування, ₴"
        emptyText="—"
        options={{ maximumFractionDigits: 0 }}
      />

      <DateField source="createdAt" label="Відкрито" showTime />
      <DateField source="closedAt" label="Закрито" showTime emptyText="—" />

      <LiabilityActions label="Дії" />
    </Datagrid>
  </List>
);
