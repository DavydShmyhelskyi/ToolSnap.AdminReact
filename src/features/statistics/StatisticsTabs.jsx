import { useState } from "react";
import { useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { formatMoment, formatNumber } from "../../utils/datetime";
import { dateLocale, tr } from "../../i18n";

// Понад дві доби показуємо в днях: «41 д 20 год» читається легше за «1004.4 год».
const hours = (value) => {
  if (value == null) return "—";
  if (value < 48) return tr("StatisticsTabs.hod", { value: formatNumber(value) });
  const whole = Math.round(value);
  const days = Math.floor(whole / 24);
  const rest = whole % 24;
  return rest ? tr("StatisticsTabs.d_hod", { days, rest }) : tr("StatisticsTabs.d", { days });
};
const money = (value) => tr("StatisticsTabs.hrn", { v1: Number(value).toLocaleString(dateLocale()) });

// Усі підсумки приходять із сервера готовими (агрегатні запити в базі);
// сторінка лише показує їх.
const useStats = (path, period) => {
  const dataProvider = useDataProvider();
  return useQuery({
    queryKey: ["statistics", path, period.from, period.to],
    queryFn: () => dataProvider.getResource(`statistics/${path}?from=${period.from}&to=${period.to}`),
  });
};

const Tile = ({ label, value, hint }) => (
  <Card variant="outlined" sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography component="p" variant="h4">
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

const PerDay = ({ days }) =>
  days.length === 0 ? (
    <Typography color="text.secondary">{tr("StatisticsTabs.za_tsei_period_dii")}</Typography>
  ) : (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{tr("StatisticsTabs.den")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.vydano")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.povernuto")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {days.map((d) => (
            <TableRow key={d.day}>
              <TableCell>{new Date(d.day).toLocaleDateString(dateLocale())}</TableCell>
              <TableCell align="right">{d.takes}</TableCell>
              <TableCell align="right">{d.returns}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

export const CompanyTab = ({ period }) => {
  const query = useStats("company", period);
  const s = query.data;
  if (!s) return <Loading query={query} />;
  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile
            label={tr("StatisticsTabs.aktyvnykh_pratsivnykiv")}
            value={s.activeWorkers}
            hint={tr("StatisticsTabs.braly_instrument_za_period")}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile label={tr("StatisticsTabs.vydach_za_period")} value={s.takes} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile label={tr("StatisticsTabs.povernen_za_period")} value={s.returns} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile label={tr("StatisticsTabs.z_poshkodzhenniam")} value={s.damagedReturns} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile
            label={tr("StatisticsTabs.serednii_chas_na_rukakh")}
            value={hours(s.averageHoldHours)}
            hint={tr("StatisticsTabs.dlia_povernenykh_za_period")}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile
            label={tr("StatisticsTabs.vidkryti_borhy")}
            value={money(s.debtAmount)}
            hint={tr("StatisticsTabs.zapysiv", { debtCount: s.debtCount })}
          />
        </Grid>
      </Grid>
      <Typography variant="h6">{tr("StatisticsTabs.dynamika_po_dniakh")}</Typography>
      <PerDay days={s.perDay} />
    </Stack>
  );
};

export const LocationsTab = ({ period }) => {
  const query = useStats("locations", period);
  if (!query.data) return <Loading query={query} />;
  if (query.data.length === 0) {
    return <Typography color="text.secondary">{tr("StatisticsTabs.ob_iektiv_iz_rukhom")}</Typography>;
  }
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{tr("StatisticsTabs.ob_iekt")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.vydano")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.povernuto")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.na_rukakh_vydani_tut")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.prostrocheno")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.z_poshkodzhenniam")}</TableCell>
            <TableCell align="right">{tr("StatisticsTabs.serednii_chas")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {query.data.map((l) => (
            <TableRow key={l.locationId}>
              <TableCell>{l.name}</TableCell>
              <TableCell align="right">{l.takes}</TableCell>
              <TableCell align="right">{l.returns}</TableCell>
              <TableCell align="right">{l.onHands}</TableCell>
              <TableCell align="right">{l.overdue}</TableCell>
              <TableCell align="right">{l.damagedReturns}</TableCell>
              <TableCell align="right">{hours(l.averageHoldHours)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const WorkerCard = ({ worker, period, onClose }) => {
  const query = useStats(`workers/${worker.userId}`, period);
  const w = query.data?.worker ?? worker;
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{worker.fullName}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Grid container spacing={2}>
            <Grid size={6}>
              <Tile label={tr("StatisticsTabs.vydano")} value={w.takes} />
            </Grid>
            <Grid size={6}>
              <Tile label={tr("StatisticsTabs.povernuto")} value={w.returns} />
            </Grid>
            <Grid size={6}>
              <Tile
                label={tr("StatisticsTabs.na_rukakh")}
                value={w.onHands}
                hint={tr("StatisticsTabs.prostrocheno_2", { overdue: w.overdue })}
              />
            </Grid>
            <Grid size={6}>
              <Tile
                label={tr("StatisticsTabs.borh")}
                value={money(w.debtAmount)}
                hint={tr("StatisticsTabs.zapysiv", { debtCount: w.debtCount })}
              />
            </Grid>
          </Grid>
          <Typography variant="body2">
            {tr("StatisticsTabs.serednii_chas_na_rukakh_2")} {hours(w.averageHoldHours)}
            {tr("StatisticsTabs.ostannia_diia")} {formatMoment(w.lastActionAt)}.
          </Typography>
          {query.data ? <PerDay days={query.data.perDay} /> : <Loading query={query} />}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export const WorkersTab = ({ period }) => {
  const query = useStats("workers", period);
  const [selected, setSelected] = useState(null);
  if (!query.data) return <Loading query={query} />;
  return (
    <>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{tr("StatisticsTabs.pratsivnyk")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.vydano")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.povernuto")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.na_rukakh")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.prostrocheno")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.z_poshkodzhenniam")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.serednii_chas")}</TableCell>
              <TableCell align="right">{tr("StatisticsTabs.borh")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {query.data.map((w) => (
              <TableRow key={w.userId} hover sx={{ cursor: "pointer" }} onClick={() => setSelected(w)}>
                {/* Кнопка, а не лише клік по рядку: картка відкривається й з клавіатури. */}
                <TableCell>
                  <Link
                    component="button"
                    type="button"
                    color="inherit"
                    underline="hover"
                    sx={{ textAlign: "left" }}
                  >
                    {w.fullName}
                  </Link>
                </TableCell>
                <TableCell align="right">{w.takes}</TableCell>
                <TableCell align="right">{w.returns}</TableCell>
                <TableCell align="right">{w.onHands}</TableCell>
                <TableCell align="right">{w.overdue}</TableCell>
                <TableCell align="right">{w.damagedReturns}</TableCell>
                <TableCell align="right">{hours(w.averageHoldHours)}</TableCell>
                <TableCell align="right">{w.debtAmount > 0 ? money(w.debtAmount) : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {selected && <WorkerCard worker={selected} period={period} onClose={() => setSelected(null)} />}
    </>
  );
};

// Вибір періоду над вкладками статистики.
export const PeriodBar = ({ period, onChange }) => {
  const change = (key) => (event) => {
    const value = event.target.value;
    if (value) onChange({ ...period, [key]: value });
  };

  return (
    <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center" flexWrap="wrap">
      <TextField
        type="date"
        size="small"
        label={tr("StatisticsTabs.z")}
        value={period.from}
        onChange={change("from")}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        type="date"
        size="small"
        label={tr("StatisticsTabs.po")}
        value={period.to}
        onChange={change("to")}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <Typography variant="body2" color="text.secondary">
        {tr("StatisticsTabs.pokaznyky_zaraz_vid_periodu")}
      </Typography>
    </Stack>
  );
};
