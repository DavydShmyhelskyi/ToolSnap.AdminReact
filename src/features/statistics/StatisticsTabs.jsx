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
import { formatMoment } from "../../utils/datetime";


// Понад дві доби показуємо в днях: «41 д 20 год» читається легше за «1004.4 год».
const hours = (value) => {
  if (value == null) return "—";
  if (value < 48) return `${value} год`;
  const whole = Math.round(value);
  const days = Math.floor(whole / 24);
  const rest = whole % 24;
  return rest ? `${days} д ${rest} год` : `${days} д`;
};
const money = (value) => `${Number(value).toLocaleString("uk-UA")} грн`;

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
      <Typography variant="h4">{value}</Typography>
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
    <Typography color="text.secondary">За цей період дій не було.</Typography>
  ) : (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>День</TableCell>
            <TableCell align="right">Видано</TableCell>
            <TableCell align="right">Повернуто</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {days.map((d) => (
            <TableRow key={d.day}>
              <TableCell>{new Date(d.day).toLocaleDateString("uk-UA")}</TableCell>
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
        <Grid size={{ xs: 6, md: 3 }}><Tile label="Активних працівників" value={s.activeWorkers} hint="брали інструмент за період" /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Tile label="Видач за період" value={s.takes} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Tile label="Повернень за період" value={s.returns} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Tile label="З пошкодженням" value={s.damagedReturns} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Tile label="Середній час на руках" value={hours(s.averageHoldHours)} hint="для повернених за період" /></Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Tile label="Відкриті борги" value={money(s.debtAmount)} hint={`записів: ${s.debtCount}`} />
        </Grid>
      </Grid>
      <Typography variant="h6">Динаміка по днях</Typography>
      <PerDay days={s.perDay} />
    </Stack>
  );
};

export const LocationsTab = ({ period }) => {
  const query = useStats("locations", period);
  if (!query.data) return <Loading query={query} />;
  if (query.data.length === 0) {
    return <Typography color="text.secondary">Об'єктів із рухом інструментів немає.</Typography>;
  }
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Об'єкт</TableCell>
            <TableCell align="right">Видано</TableCell>
            <TableCell align="right">Повернуто</TableCell>
            <TableCell align="right">На руках (видані тут)</TableCell>
            <TableCell align="right">Прострочено</TableCell>
            <TableCell align="right">З пошкодженням</TableCell>
            <TableCell align="right">Середній час</TableCell>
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
            <Grid size={6}><Tile label="Видано" value={w.takes} /></Grid>
            <Grid size={6}><Tile label="Повернуто" value={w.returns} /></Grid>
            <Grid size={6}><Tile label="На руках" value={w.onHands} hint={`прострочено: ${w.overdue}`} /></Grid>
            <Grid size={6}><Tile label="Борг" value={money(w.debtAmount)} hint={`записів: ${w.debtCount}`} /></Grid>
          </Grid>
          <Typography variant="body2">
            Середній час на руках: {hours(w.averageHoldHours)}. Остання дія: {formatMoment(w.lastActionAt)}.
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
              <TableCell>Працівник</TableCell>
              <TableCell align="right">Видано</TableCell>
              <TableCell align="right">Повернуто</TableCell>
              <TableCell align="right">На руках</TableCell>
              <TableCell align="right">Прострочено</TableCell>
              <TableCell align="right">З пошкодженням</TableCell>
              <TableCell align="right">Середній час</TableCell>
              <TableCell align="right">Борг</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {query.data.map((w) => (
              <TableRow key={w.userId} hover sx={{ cursor: "pointer" }} onClick={() => setSelected(w)}>
                <TableCell>{w.fullName}</TableCell>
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
      <TextField type="date" size="small" label="З" value={period.from} onChange={change("from")} slotProps={{ inputLabel: { shrink: true } }} />
      <TextField type="date" size="small" label="По" value={period.to} onChange={change("to")} slotProps={{ inputLabel: { shrink: true } }} />
      <Typography variant="body2" color="text.secondary">
        Показники «зараз» від періоду не залежать.
      </Typography>
    </Stack>
  );
};
