import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { defaultPeriod } from "../statistics/period";
import { formatMoment } from "../../utils/datetime";
import { duration } from "./duration";

// Значення для <input type="datetime-local"> у місцевому часі.
const toLocalInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return shifted.toISOString().slice(0, 16);
};

const daysOf = (period) => {
  const days = [];
  for (let d = new Date(`${period.from}T00:00:00Z`); d <= new Date(`${period.to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
};

const Tile = ({ label, value, hint, tone }) => (
  <Card variant="outlined" sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h4" color={tone}>
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const Loading = ({ query }) =>
  query.isPending ? (
    <CircularProgress size={28} />
  ) : query.error ? (
    <Alert severity="error">{query.error.message}</Alert>
  ) : null;

// Табель: працівник × день, години з урахуванням перерв (рахує сервер).
const Timesheet = ({ stats, period }) => {
  const days = daysOf(period);
  if (stats.workers.length === 0) {
    return <Typography color="text.secondary">За цей період змін не було.</Typography>;
  }
  return (
    // width: 0 + minWidth: 100% — таблиця не розпирає сторінку, а гортається всередині.
    <TableContainer component={Paper} variant="outlined" sx={{ width: 0, minWidth: "100%", overflowX: "auto" }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ position: "sticky", left: 0, zIndex: 3, bgcolor: "background.paper" }}>Працівник</TableCell>
            {days.map((day) => (
              <TableCell key={day} align="center" sx={{ whiteSpace: "nowrap", px: 0.75 }}>
                {new Date(`${day}T00:00:00Z`).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", timeZone: "UTC" })}
              </TableCell>
            ))}
            <TableCell align="right">Разом</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stats.workers.map((worker) => {
            const byDay = Object.fromEntries(worker.days.map((d) => [d.day, d.workedMinutes]));
            return (
              <TableRow key={worker.userId} hover>
                <TableCell sx={{ position: "sticky", left: 0, bgcolor: "background.paper", whiteSpace: "nowrap" }}>
                  {worker.fullName}
                  {worker.needsReview > 0 && (
                    <Chip size="small" color="warning" label="забута зміна" sx={{ ml: 1 }} />
                  )}
                </TableCell>
                {days.map((day) => (
                  <TableCell key={day} align="center" sx={{ px: 0.75, color: byDay[day] ? "text.primary" : "text.disabled" }}>
                    {byDay[day] ? (byDay[day] / 60).toFixed(1) : "·"}
                  </TableCell>
                ))}
                <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                  {duration(worker.workedMinutes)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const History = ({ shiftId }) => {
  const dataProvider = useDataProvider();
  const query = useQuery({
    queryKey: ["work-shift-edits", shiftId],
    queryFn: () => dataProvider.getResource(`work-shifts/${shiftId}/edits`),
  });
  if (!query.data) return <Loading query={query} />;
  if (query.data.length === 0) return <Typography color="text.secondary">Виправлень не було.</Typography>;
  return (
    <Stack spacing={1}>
      {query.data.map((edit) => (
        <Paper key={edit.id} variant="outlined" sx={{ p: 1.5 }}>
          <Typography variant="body2" fontWeight={600}>
            {formatMoment(edit.editedAt)} · {edit.editorName ?? "—"}
          </Typography>
          <Typography variant="body2">
            Було: {formatMoment(edit.oldStartedAt)} – {edit.oldEndedAt ? formatMoment(edit.oldEndedAt) : "не закрита"}
          </Typography>
          <Typography variant="body2">
            Стало: {formatMoment(edit.newStartedAt)} – {edit.newEndedAt ? formatMoment(edit.newEndedAt) : "не закрита"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Причина: {edit.reason}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
};

// Виправлення часу. Причина обов'язкова: сервер її вимагає й зберігає в журналі.
const CorrectDialog = ({ shift, onClose, onSaved }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [startedAt, setStartedAt] = useState(toLocalInput(shift.startedAt));
  const [endedAt, setEndedAt] = useState(toLocalInput(shift.endedAt));
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState(0);

  const save = async () => {
    setSaving(true);
    const result = await dataProvider.sendJson("PATCH", `work-shifts/${shift.id}`, {
      startedAt: new Date(startedAt).toISOString(),
      endedAt: endedAt ? new Date(endedAt).toISOString() : null,
      reason,
    });
    setSaving(false);
    if (!result.ok) {
      const errors = result.data?.errors ? Object.values(result.data.errors).flat().join(" ") : null;
      notify(errors || result.message || "Не вдалося зберегти", { type: "error" });
      return;
    }
    notify("Зміну виправлено", { type: "info" });
    onSaved();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {shift.userName} · {shift.locationName}
      </DialogTitle>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
        <Tab label="Виправити" />
        <Tab label="Історія" />
      </Tabs>
      <DialogContent>
        {tab === 0 ? (
          <Stack spacing={2} sx={{ pt: 1 }}>
            {shift.needsReview && (
              <Alert severity="warning">
                Зміна відкрита понад 16 годин. Імовірно, працівник забув її закрити — вкажіть фактичний кінець.
              </Alert>
            )}
            <TextField
              label="Початок"
              type="datetime-local"
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Кінець"
              type="datetime-local"
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              helperText={shift.endedAt ? "" : "Порожньо — зміна лишається відкритою"}
            />
            <TextField
              label="Причина виправлення"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              multiline
              minRows={2}
              helperText="Обов'язково: зберігається в історії зміни"
            />
          </Stack>
        ) : (
          <History shiftId={shift.id} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Закрити</Button>
        {tab === 0 && (
          <Button variant="contained" onClick={save} disabled={saving || !reason.trim() || !startedAt}>
            Зберегти
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const Shifts = ({ shifts, onEdit }) =>
  shifts.length === 0 ? (
    <Typography color="text.secondary">Змін за період немає.</Typography>
  ) : (
    <TableContainer component={Paper} variant="outlined" sx={{ width: 0, minWidth: "100%", overflowX: "auto" }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Працівник</TableCell>
            <TableCell>Об'єкт</TableCell>
            <TableCell>Початок</TableCell>
            <TableCell>Кінець</TableCell>
            <TableCell align="right">Перерви</TableCell>
            <TableCell align="right">Відпрацьовано</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {[...shifts].reverse().map((shift) => (
            <TableRow key={shift.id} hover>
              <TableCell>{shift.userName}</TableCell>
              <TableCell>{shift.locationName}</TableCell>
              <TableCell>{formatMoment(shift.startedAt)}</TableCell>
              <TableCell>
                {shift.endedAt ? (
                  formatMoment(shift.endedAt)
                ) : shift.needsReview ? (
                  <Chip size="small" color="warning" label="забута" />
                ) : (
                  <Chip size="small" color="success" label="триває" />
                )}
              </TableCell>
              <TableCell align="right">{shift.breaks.length}</TableCell>
              <TableCell align="right">{duration(shift.workedMinutes)}</TableCell>
              <TableCell align="right">
                <Button size="small" onClick={() => onEdit(shift)}>
                  {shift.needsReview ? "Закрити" : "Виправити"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

// «Робочий час»: табель за період, перелік змін і виправлення адміністратором.
export const WorkTimePage = () => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState(defaultPeriod);
  const [tab, setTab] = useState(0);
  const [editing, setEditing] = useState(null);

  const range = `from=${period.from}&to=${period.to}`;
  const stats = useQuery({
    queryKey: ["work-time", "stats", period.from, period.to],
    queryFn: () => dataProvider.getResource(`statistics/work-time?${range}`),
  });
  const shifts = useQuery({
    queryKey: ["work-time", "shifts", period.from, period.to],
    queryFn: () => dataProvider.getResource(`work-shifts?${range}`),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["work-time"] });

  return (
    <Stack spacing={2} sx={{ p: 2 }}>
      <Title title="Робочий час" />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
        <Typography variant="h5" sx={{ flex: 1 }}>
          Робочий час
        </Typography>
        <TextField
          label="З"
          type="date"
          size="small"
          value={period.from}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, from: e.target.value }))}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="По"
          type="date"
          size="small"
          value={period.to}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, to: e.target.value }))}
          InputLabelProps={{ shrink: true }}
        />
      </Stack>

      {stats.data ? (
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label="Відпрацьовано" value={duration(stats.data.workedMinutes)} hint="без перерв" />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label="Змін" value={stats.data.shifts} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label="Працівників" value={stats.data.workers.length} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile
              label="Забуті зміни"
              value={stats.data.needsReview}
              hint="відкриті понад 16 год"
              tone={stats.data.needsReview > 0 ? "warning.main" : undefined}
            />
          </Grid>
        </Grid>
      ) : (
        <Loading query={stats} />
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)}>
        <Tab label="Табель" />
        <Tab label="Зміни" />
      </Tabs>
      {tab === 0 &&
        (stats.data ? <Timesheet stats={stats.data} period={period} /> : <Loading query={stats} />)}
      {tab === 1 &&
        (shifts.data ? <Shifts shifts={shifts.data} onEdit={setEditing} /> : <Loading query={shifts} />)}

      {editing && (
        <CorrectDialog
          shift={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
        />
      )}
    </Stack>
  );
};
