import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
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
import { formatMoment, toLocalInput } from "../../utils/datetime";
import { duration } from "./duration";
import { LoadMore } from "../../components/LoadMore";
import { useChunked } from "../../components/useChunked";
import { dateLocale, tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";
import { EmptyState } from "../../components/EmptyState";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

const daysOf = (period) => {
  const days = [];
  for (
    let d = new Date(`${period.from}T00:00:00Z`);
    d <= new Date(`${period.to}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1)
  ) {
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
      <Typography component="p" variant="h4" color={tone}>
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

const dayName = (day, month, withDay = true) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(dateLocale(), {
    ...(withDay && { day: "2-digit" }),
    month,
    timeZone: "UTC",
  });

// «Разом» лишається на видноті, коли дні не вміщуються; на телефоні для двох закріплених колонок замало місця.
const totalSx = { position: { sm: "sticky" }, right: { sm: 0 }, bgcolor: "background.paper" };

// Табель: працівник × день, години з урахуванням перерв (рахує сервер).
const Timesheet = ({ stats, period }) => {
  const days = daysOf(period);
  if (stats.workers.length === 0) {
    return (
      <EmptyState
        icon={AccessTimeRoundedIcon}
        title={tr("WorkTimePage.za_tsei_period_zmin")}
        hint={tr("empty.shifts")}
      />
    );
  }
  return (
    // width: 0 + minWidth: 100% — таблиця не розпирає сторінку, а гортається всередині.
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ width: 0, minWidth: "100%", overflowX: "auto" }}
    >
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ position: "sticky", left: 0, zIndex: 3, bgcolor: "background.paper" }}>
              {tr("WorkTimePage.pratsivnyk")}
            </TableCell>
            {days.map((day) => (
              // Місяць — лише над першим днем: так 31 день вміщується без прокручування.
              <TableCell
                key={day}
                align="center"
                title={dayName(day, "2-digit")}
                aria-label={dayName(day, "2-digit")}
                sx={{ px: 0.25, fontSize: 12, lineHeight: 1.3 }}
              >
                <Box
                  component="span"
                  sx={{
                    display: "block",
                    height: 16,
                    fontSize: 11,
                    color: "text.secondary",
                    whiteSpace: "nowrap",
                  }}
                >
                  {day === days[0] || day.endsWith("-01") ? dayName(day, "short", false) : ""}
                </Box>
                {day.slice(8)}
              </TableCell>
            ))}
            <TableCell align="right" sx={{ ...totalSx, zIndex: { sm: 3 } }}>
              {tr("WorkTimePage.razom")}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stats.workers.map((worker) => {
            const byDay = Object.fromEntries(worker.days.map((d) => [d.day, d.workedMinutes]));
            return (
              <TableRow key={worker.userId} hover>
                <TableCell
                  sx={{
                    position: "sticky",
                    left: 0,
                    bgcolor: "background.paper",
                    whiteSpace: { sm: "nowrap" },
                    minWidth: 124,
                    maxWidth: { xs: 140, sm: "none" },
                    px: { xs: 1, sm: 2 },
                    fontSize: { xs: 13, sm: 14 },
                    overflowWrap: "anywhere",
                  }}
                >
                  {worker.fullName}
                  {worker.needsReview > 0 && (
                    <Chip
                      size="small"
                      color="warning"
                      label={tr("WorkTimePage.zabuta_zmina")}
                      sx={{ ml: 1 }}
                    />
                  )}
                </TableCell>
                {days.map((day) => (
                  <TableCell
                    key={day}
                    align="center"
                    sx={{ px: 0.25, fontSize: 12, color: byDay[day] ? "text.primary" : "text.secondary" }}
                  >
                    {byDay[day]
                      ? (byDay[day] / 60).toLocaleString(dateLocale(), {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })
                      : "·"}
                  </TableCell>
                ))}
                <TableCell align="right" sx={{ ...totalSx, fontWeight: 600, whiteSpace: "nowrap" }}>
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
  if (query.data.length === 0)
    return <Typography color="text.secondary">{tr("WorkTimePage.vypravlen_ne_bulo")}</Typography>;
  return (
    <Stack spacing={1}>
      {query.data.map((edit) => (
        <Paper key={edit.id} variant="outlined" sx={{ p: 1.5 }}>
          <Typography variant="body2" fontWeight={600}>
            {formatMoment(edit.editedAt)} · {edit.editorName ?? "—"}
          </Typography>
          <Typography variant="body2">
            {tr("WorkTimePage.bulo")} {formatMoment(edit.oldStartedAt)} –{" "}
            {edit.oldEndedAt ? formatMoment(edit.oldEndedAt) : tr("WorkTimePage.ne_zakryta")}
          </Typography>
          <Typography variant="body2">
            {tr("WorkTimePage.stalo")} {formatMoment(edit.newStartedAt)} –{" "}
            {edit.newEndedAt ? formatMoment(edit.newEndedAt) : tr("WorkTimePage.ne_zakryta")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {tr("WorkTimePage.prychyna")} {edit.reason}
            {edit.newWorkedMinutes != null &&
              ` · ${tr("editpolicy.diff", {
                value: `${edit.newWorkedMinutes >= edit.oldWorkedMinutes ? "+" : "−"}${duration(Math.abs(edit.newWorkedMinutes - edit.oldWorkedMinutes))}`,
              })}`}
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
      notify(errors || result.message || tr("WorkTimePage.ne_vdalosia_zberehty"), { type: "error" });
      return;
    }
    notify(tr("WorkTimePage.zminu_vypravleno"), { type: "info" });
    onSaved();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {shift.userName} · {shift.locationName}
      </DialogTitle>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
        <Tab label={tr("WorkTimePage.vypravyty")} />
        <Tab label={tr("WorkTimePage.istoriia")} />
      </Tabs>
      <DialogContent>
        {tab === 0 ? (
          <Stack spacing={2} sx={{ pt: 1 }}>
            {shift.needsReview && (
              <Alert severity="warning">{tr("WorkTimePage.zmina_vidkryta_ponad_16")}</Alert>
            )}
            <TextField
              label={tr("WorkTimePage.pochatok")}
              type="datetime-local"
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label={tr("WorkTimePage.kinets")}
              type="datetime-local"
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              helperText={shift.endedAt ? "" : tr("WorkTimePage.porozhno_zmina_lyshaietsia_vidkrytoiu")}
            />
            <TextField
              label={tr("WorkTimePage.prychyna_vypravlennia")}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              multiline
              minRows={2}
              helperText={tr("WorkTimePage.obov_iazkovo_zberihaietsia_v")}
            />
          </Stack>
        ) : (
          <History shiftId={shift.id} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("WorkTimePage.zakryty")}</Button>
        {tab === 0 && (
          <Button variant="contained" onClick={save} disabled={saving || !reason.trim() || !startedAt}>
            {tr("WorkTimePage.zberehty")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const Shifts = ({ shifts, onEdit }) =>
  shifts.length === 0 ? (
    <Typography color="text.secondary">{tr("WorkTimePage.zmin_za_period_nemaie")}</Typography>
  ) : (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ width: 0, minWidth: "100%", overflowX: "auto" }}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{tr("WorkTimePage.pratsivnyk")}</TableCell>
            <TableCell>{tr("WorkTimePage.ob_iekt")}</TableCell>
            <TableCell>{tr("WorkTimePage.pochatok")}</TableCell>
            <TableCell>{tr("WorkTimePage.kinets")}</TableCell>
            <TableCell align="right">{tr("WorkTimePage.perervy")}</TableCell>
            <TableCell align="right">{tr("WorkTimePage.vidpratsovano")}</TableCell>
            <TableCell>
              <HiddenLabel id="actions" />
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {shifts.map((shift) => (
            <TableRow key={shift.id} hover>
              <TableCell>{shift.userName}</TableCell>
              <TableCell>{shift.locationName}</TableCell>
              <TableCell>
                {formatMoment(shift.startedAt)}
                {/* Позначки правок працівника. */}
                {shift.source === "manual" && (
                  <Chip size="small" variant="outlined" label={tr("editpolicy.manual")} sx={{ ml: 1 }} />
                )}
                {shift.receivedLate && (
                  <Chip
                    size="small"
                    color="warning"
                    variant="outlined"
                    label={tr("WorkTimePage.late")}
                    title={tr("WorkTimePage.late_hint")}
                    sx={{ ml: 1 }}
                  />
                )}
                {shift.editedAt && (
                  <Chip size="small" variant="outlined" label={tr("editpolicy.changed")} sx={{ ml: 1 }} />
                )}
              </TableCell>
              <TableCell>
                {shift.endedAt ? (
                  formatMoment(shift.endedAt)
                ) : shift.needsReview ? (
                  <Chip size="small" color="warning" label={tr("WorkTimePage.zabuta")} />
                ) : (
                  <Chip size="small" color="success" label={tr("WorkTimePage.tryvaie")} />
                )}
              </TableCell>
              <TableCell align="right">{shift.breaks.length}</TableCell>
              <TableCell align="right">{duration(shift.workedMinutes)}</TableCell>
              <TableCell align="right">
                <Button size="small" onClick={() => onEdit(shift)}>
                  {shift.needsReview ? tr("WorkTimePage.zakryty") : tr("WorkTimePage.vypravyty")}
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
  // Зміни — порціями, найновіші зверху.
  const shifts = useChunked("work-time", "work-shifts", {
    from: period.from,
    to: period.to,
    _sort: "startedAt",
    _order: "DESC",
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["work-time"] });

  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Title title={tr("WorkTimePage.robochyi_chas")} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
        <Box sx={{ flex: 1, display: { xs: "none", sm: "block" } }} />
        <TextField
          label={tr("WorkTimePage.z")}
          type="date"
          size="small"
          value={period.from}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, from: e.target.value }))}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label={tr("WorkTimePage.po")}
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
            <Tile
              label={tr("WorkTimePage.vidpratsovano")}
              value={duration(stats.data.workedMinutes)}
              hint={tr("WorkTimePage.bez_pererv")}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label={tr("WorkTimePage.zmin")} value={stats.data.shifts} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label={tr("WorkTimePage.pratsivnykiv")} value={stats.data.workers.length} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile
              label={tr("WorkTimePage.zabuti_zminy")}
              value={stats.data.needsReview}
              hint={tr("WorkTimePage.vidkryti_ponad_16_hod")}
              tone={stats.data.needsReview > 0 ? "warning.main" : undefined}
            />
          </Grid>
        </Grid>
      ) : (
        <Loading query={stats} />
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)}>
        <Tab label={tr("WorkTimePage.tabel")} />
        <Tab label={tr("WorkTimePage.zminy")} />
      </Tabs>
      {tab === 0 &&
        (stats.data ? <Timesheet stats={stats.data} period={period} /> : <Loading query={stats} />)}
      {tab === 1 &&
        (shifts.total == null ? (
          <Loading query={{ isPending: !shifts.error, error: shifts.error }} />
        ) : (
          <>
            <Shifts shifts={shifts.rows} onEdit={setEditing} />
            {shifts.total > 0 && <LoadMore {...shifts} />}
          </>
        ))}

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
