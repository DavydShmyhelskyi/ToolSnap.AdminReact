import { useState } from "react";
import { useDataProvider, useGetMany, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { formatMoment, formatMoney } from "../../utils/datetime";
import { canEditHere } from "../developer/company";
import { tr } from "../../i18n";

const isVehicleDebt = (report) =>
  Boolean(report.vehicleId) && report.payer === "worker" && !report.paidAt && report.status !== "rejected";

const AmountDialog = ({ report, busy, onSubmit, onClose }) => {
  const [amount, setAmount] = useState(String(report.amount ?? ""));
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("vehicleDebts.change")}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          sx={{ mt: 1 }}
          type="number"
          label={tr("damage.amount")}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("damage.close")}</Button>
        <Button
          variant="contained"
          disabled={busy || !(Number(amount) > 0)}
          onClick={() => onSubmit(Number(amount))}
        >
          {tr("common.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const PaidDialog = ({ report, busy, onSubmit, onClose }) => (
  <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle>{tr("vehicleDebts.paid_question", { amount: formatMoney(report.amount) })}</DialogTitle>
    <DialogContent>{tr("vehicleDebts.paid_hint")}</DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{tr("damage.close")}</Button>
      <Button variant="contained" disabled={busy} onClick={onSubmit}>
        {tr("vehicleDebts.paid")}
      </Button>
    </DialogActions>
  </Dialog>
);

// Борги за техніку зберігаються в самому репорті, а не серед відповідальності за інструмент: показуємо їх поруч.
export const VehicleDebts = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, refetch } = useQuery({
    queryKey: ["damage", "vehicle-debts"],
    queryFn: async () => {
      const reports = await dataProvider.getResource("damage-reports");
      return Array.isArray(reports) ? reports : [];
    },
  });
  const debts = (data ?? []).filter(isVehicleDebt);
  const ids = (key) => [...new Set(debts.map((r) => r[key]).filter(Boolean))];
  const options = { enabled: debts.length > 0 };
  const { data: vehicles } = useGetMany("vehicles", { ids: ids("vehicleId") }, options);
  const { data: users } = useGetMany("users", { ids: ids("responsibleUserId") }, options);
  if (debts.length === 0) return null;

  const save = async (report, change) => {
    setBusy(true);
    const result = await dataProvider.sendJson("PATCH", `damage-reports/${report.id}/decide`, {
      status: report.status,
      payer: "worker",
      ...change,
    });
    setBusy(false);
    if (!result.ok) return notify(result.message, { type: "error" });
    notify(tr("damage.saved"), { type: "success" });
    setDialog(null);
    refetch();
  };

  return (
    <Card variant="outlined" sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h6" component="h2">
          {tr("vehicleDebts.title", {
            amount: formatMoney(debts.reduce((sum, r) => sum + (r.amount ?? 0), 0)),
          })}
        </Typography>
        {debts.map((report) => (
          <Box
            key={report.id}
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              alignItems: "center",
              py: 1,
              borderTop: 1,
              borderColor: "divider",
            }}
          >
            <Box sx={{ flex: "1 1 240px", minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700 }}>
                {vehicles?.find((v) => v?.id === report.vehicleId)?.plateNumber ?? tr("damage.vehicle")} ·{" "}
                {users?.find((u) => u?.id === report.responsibleUserId)?.fullName ?? "—"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatMoment(report.occurredAt)} · {report.description}
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 700 }}>{formatMoney(report.amount)}</Typography>
            {canEditHere("damage.liabilities") && (
              <>
                <Button size="small" onClick={() => setDialog({ kind: "amount", report })}>
                  {tr("vehicleDebts.change")}
                </Button>
                <Button size="small" variant="outlined" onClick={() => setDialog({ kind: "paid", report })}>
                  {tr("vehicleDebts.paid")}
                </Button>
              </>
            )}
          </Box>
        ))}
      </CardContent>
      {dialog?.kind === "amount" && (
        <AmountDialog
          report={dialog.report}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={(amount) => save(dialog.report, { amount })}
        />
      )}
      {dialog?.kind === "paid" && (
        <PaidDialog
          report={dialog.report}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={() => save(dialog.report, { paid: true })}
        />
      )}
    </Card>
  );
};
