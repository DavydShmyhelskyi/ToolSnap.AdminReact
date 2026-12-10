import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { AuthImage } from "../../components/AuthImage";
import { defaultPeriod } from "../statistics/period";
import { formatMoment } from "../../utils/datetime";

const money = (value) => `${Number(value ?? 0).toLocaleString("uk-UA", { maximumFractionDigits: 2 })} грн`;

const STATUS = {
  open: { label: "Триває", color: "info" },
  closed: { label: "Закрита", color: "success" },
  cancelled: { label: "Скасована", color: "default" },
};

const PAYMENT_KIND = {
  prepayment: "Передоплата",
  final: "Оплата",
  deposit_in: "Застава внесена",
  deposit_out: "Застава повернута",
};

const errorText = (result, fallback) =>
  (result.data?.errors ? Object.values(result.data.errors).flat().join(" ") : null) || result.message || fallback;

// Значення для <input type="datetime-local"> у місцевому часі.
const toLocalInput = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

const useSend = (onDone) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
  const send = async (method, path, body, success) => {
    setBusy(true);
    const result = await dataProvider.sendJson(method, path, body);
    setBusy(false);
    if (!result.ok) {
      notify(errorText(result, "Не вдалося виконати дію"), { type: "error" });
      return null;
    }
    if (success) notify(success, { type: "info" });
    onDone?.();
    return result.data;
  };
  return { send, busy };
};

// Оформлення оренди: клієнт (наявний чи новий), інструмент із ціною за добу, строк, застава.
const CreateDialog = ({ onClose, onCreated }) => {
  const dataProvider = useDataProvider();
  const renters = useQuery({ queryKey: ["renters"], queryFn: () => dataProvider.getResource("renters") });
  const tools = useQuery({ queryKey: ["tools-all"], queryFn: () => dataProvider.getResource("tools") });
  const [renter, setRenter] = useState(null);
  const [newRenter, setNewRenter] = useState({ name: "", phone: "", documentNote: "" });
  const [items, setItems] = useState([]);
  const [dueAt, setDueAt] = useState(() => toLocalInput(new Date(Date.now() + 3 * 86_400_000)));
  const [deposit, setDeposit] = useState("0");
  const [prepayment, setPrepayment] = useState("0");
  const [note, setNote] = useState("");
  const { send, busy } = useSend();

  const chosen = new Set(items.map((i) => i.tool.id));
  const toolLabel = (t) => `${t.serialNumber || "без номера"}`;

  const submit = async () => {
    let renterId = renter?.id;
    if (!renterId) {
      const created = await send("POST", "renters", newRenter);
      if (!created) return;
      renterId = created.id;
    }
    const rental = await send(
      "POST",
      "rentals",
      {
        renterId,
        dueAt: new Date(dueAt).toISOString(),
        deposit: Number(deposit) || 0,
        prepayment: Number(prepayment) || 0,
        note: note || null,
        items: items.map((i) => ({ toolId: i.tool.id, dailyPrice: Number(i.dailyPrice) || 0 })),
      },
      "Оренду оформлено",
    );
    if (rental) onCreated();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Нова оренда</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Autocomplete
            options={renters.data ?? []}
            getOptionLabel={(r) => (r.phone ? `${r.name} · ${r.phone}` : r.name)}
            value={renter}
            onChange={(_, v) => setRenter(v)}
            renderInput={(params) => <TextField {...params} label="Клієнт" helperText="Або заповніть нового клієнта нижче" />}
          />
          {!renter && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <TextField label="Новий клієнт" value={newRenter.name} sx={{ flex: 2 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, name: e.target.value }))} />
              <TextField label="Телефон" value={newRenter.phone} sx={{ flex: 1 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, phone: e.target.value }))} />
              <TextField label="Документ" value={newRenter.documentNote} sx={{ flex: 1 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, documentNote: e.target.value }))} />
            </Stack>
          )}

          <Autocomplete
            options={(tools.data ?? []).filter((t) => !chosen.has(t.id))}
            getOptionLabel={toolLabel}
            value={null}
            onChange={(_, t) => t && setItems((list) => [...list, { tool: t, dailyPrice: "" }])}
            renderInput={(params) => (
              <TextField {...params} label="Додати інструмент" helperText="Інструмент на руках у працівника чи в іншій оренді сервер не прийме" />
            )}
          />
          {items.map((item, index) => (
            <Stack key={item.tool.id} direction="row" spacing={1} alignItems="center">
              <Typography sx={{ flex: 1 }}>{toolLabel(item.tool)}</Typography>
              <TextField size="small" type="number" label="Ціна за добу, грн" value={item.dailyPrice} sx={{ width: 180 }}
                onChange={(e) => setItems((list) => list.map((x, i) => (i === index ? { ...x, dailyPrice: e.target.value } : x)))} />
              <IconButton aria-label="Прибрати" onClick={() => setItems((list) => list.filter((_, i) => i !== index))}>
                <DeleteOutlineRoundedIcon />
              </IconButton>
            </Stack>
          ))}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField label="Повернути до" type="datetime-local" value={dueAt} InputLabelProps={{ shrink: true }}
              onChange={(e) => setDueAt(e.target.value)} sx={{ flex: 1 }} />
            <TextField label="Застава, грн" type="number" value={deposit} onChange={(e) => setDeposit(e.target.value)} sx={{ flex: 1 }} />
            <TextField label="Передоплата, грн" type="number" value={prepayment} onChange={(e) => setPrepayment(e.target.value)} sx={{ flex: 1 }} />
          </Stack>
          <TextField label="Примітка" value={note} onChange={(e) => setNote(e.target.value)} multiline />
          <Typography variant="body2" color="text.secondary">
            Початок — зараз. Нарахування — за фактичні доби від початку до повернення (неповна доба — як повна).
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button variant="contained" onClick={submit}
          disabled={busy || items.length === 0 || (!renter && !newRenter.name.trim()) || items.some((i) => i.dailyPrice === "")}>
          Оформити
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ReturnDialog = ({ item, onClose, onSubmit }) => {
  const [damaged, setDamaged] = useState(false);
  const [note, setNote] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Прийняти: {item.serialNumber}</DialogTitle>
      <DialogContent>
        <FormControlLabel control={<Checkbox checked={damaged} onChange={(e) => setDamaged(e.target.checked)} />} label="Пошкоджено" />
        {damaged && (
          <TextField fullWidth multiline minRows={2} label="Що пошкоджено" value={note} onChange={(e) => setNote(e.target.value)} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button variant="contained" disabled={damaged && !note.trim()} onClick={() => onSubmit({ damaged, damageNote: damaged ? note.trim() : null })}>
          Прийняти
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CloseDialog = ({ rental, onClose, onSubmit }) => {
  const [finalPayment, setFinalPayment] = useState(String(Math.max(0, rental.balance)));
  const [depositReturned, setDepositReturned] = useState(String(rental.depositHeld));
  const [note, setNote] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Розрахунок</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            Нараховано: <b>{money(rental.charge)}</b> · сплачено: {money(rental.paid)} · до сплати: <b>{money(rental.balance)}</b>
          </Typography>
          <TextField label="Отримано зараз, грн" type="number" value={finalPayment} onChange={(e) => setFinalPayment(e.target.value)} />
          <TextField label="Повернути заставу, грн" type="number" value={depositReturned}
            onChange={(e) => setDepositReturned(e.target.value)}
            helperText={`Внесено ${money(rental.depositHeld)}; менша сума — решту утримано (напр., за пошкодження)`} />
          <TextField label="Примітка" value={note} onChange={(e) => setNote(e.target.value)} multiline />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button variant="contained" onClick={() => onSubmit({
          finalPayment: Number(finalPayment) || 0,
          depositReturned: Number(depositReturned) || 0,
          note: note || null,
        })}>
          Закрити оренду
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const RentalCard = ({ rental, onChanged }) => {
  const { send, busy } = useSend(onChanged);
  const [returning, setReturning] = useState(null);
  const [closing, setClosing] = useState(false);
  const [photo, setPhoto] = useState(null);
  const status = STATUS[rental.status] ?? { label: rental.status, color: "default" };
  const open = rental.status === "open";
  const allReturned = rental.items.every((i) => i.returnedAt);

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ flex: 1 }}>
            {rental.renterName}
            {rental.renterPhone && (
              <Typography component="span" color="text.secondary"> · {rental.renterPhone}</Typography>
            )}
          </Typography>
          {rental.isOverdue && <Chip size="small" color="error" label="прострочено" />}
          <Chip size="small" color={status.color} label={status.label} />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {formatMoment(rental.startsAt)} — {formatMoment(rental.dueAt)}
          {rental.closedAt && ` · закрито ${formatMoment(rental.closedAt)}`}
          {rental.note && ` · ${rental.note}`}
        </Typography>

        <Box sx={{ overflowX: "auto", width: 0, minWidth: "100%" }}>
          <Table size="small" sx={{ mt: 1 }}>
            <TableHead>
              <TableRow>
                <TableCell>Інструмент</TableCell>
                <TableCell align="right">За добу</TableCell>
                <TableCell align="right">Діб</TableCell>
                <TableCell align="right">Сума</TableCell>
                <TableCell>Стан</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rental.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.serialNumber} {item.toolTitle && <Typography component="span" variant="caption" color="text.secondary">{item.toolTitle}</Typography>}</TableCell>
                  <TableCell align="right">{money(item.dailyPrice)}</TableCell>
                  <TableCell align="right">{item.days}</TableCell>
                  <TableCell align="right">{money(item.charge)}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {item.handedOverAt ? <Chip size="small" label="видано" onClick={item.hasHandoverPhoto ? () => setPhoto(`rentals/${rental.id}/items/${item.id}/photos/handover`) : undefined} /> : null}
                      {item.returnedAt ? (
                        <Chip size="small" color={item.isDamaged ? "warning" : "success"}
                          label={item.isDamaged ? `пошкоджено: ${item.damageNote}` : "повернуто"}
                          onClick={item.hasReturnPhoto ? () => setPhoto(`rentals/${rental.id}/items/${item.id}/photos/return`) : undefined} />
                      ) : null}
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {open && !item.handedOverAt && !item.returnedAt && (
                      <Button size="small" disabled={busy}
                        onClick={() => send("POST", `rentals/${rental.id}/items/${item.id}/handover`, {}, "Позначено як видане")}>
                        Видано
                      </Button>
                    )}
                    {open && !item.returnedAt && (
                      <Button size="small" disabled={busy} onClick={() => setReturning(item)}>Прийняти</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 1.5 }} alignItems={{ md: "center" }}>
          <Typography sx={{ flex: 1 }} variant="body2">
            Нараховано <b>{money(rental.charge)}</b> · сплачено {money(rental.paid)} · до сплати <b>{money(rental.balance)}</b> · застава в компанії {money(rental.depositHeld)}
          </Typography>
          {open && (
            <>
              <Button color="inherit" disabled={busy || rental.items.some((i) => i.returnedAt)}
                onClick={() => send("POST", `rentals/${rental.id}/cancel`, {}, "Оренду скасовано")}>
                Скасувати
              </Button>
              <Button variant="contained" disabled={busy || !allReturned} onClick={() => setClosing(true)}>
                Розрахувати й закрити
              </Button>
            </>
          )}
        </Stack>
        {rental.payments.length > 0 && (
          <Typography variant="caption" color="text.secondary">
            {rental.payments.map((p) => `${PAYMENT_KIND[p.kind] ?? p.kind}: ${money(p.amount)} (${formatMoment(p.paidAt)})`).join(" · ")}
          </Typography>
        )}
      </CardContent>

      {returning && (
        <ReturnDialog item={returning} onClose={() => setReturning(null)}
          onSubmit={async (body) => {
            if (await send("POST", `rentals/${rental.id}/items/${returning.id}/return`, body, "Інструмент прийнято")) setReturning(null);
          }} />
      )}
      {closing && (
        <CloseDialog rental={rental} onClose={() => setClosing(false)}
          onSubmit={async (body) => {
            if (await send("POST", `rentals/${rental.id}/close`, body, "Оренду закрито")) setClosing(false);
          }} />
      )}
      {photo && (
        <Dialog open onClose={() => setPhoto(null)} maxWidth="md">
          <DialogContent sx={{ p: 1 }}>
            <AuthImage path={photo} height={520} />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

const Tile = ({ label, value, hint, tone }) => (
  <Card variant="outlined" sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h5" color={tone}>{value}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </CardContent>
  </Card>
);

// «Оренда»: здача інструменту клієнтам, розрахунок за доби, застава.
export const RentalsPage = () => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("open");
  const [creating, setCreating] = useState(false);
  const [period] = useState(defaultPeriod);

  const rentals = useQuery({
    queryKey: ["rentals", status],
    queryFn: () => dataProvider.getResource(`rentals${status ? `?status=${status}` : ""}`),
  });
  const stats = useQuery({
    queryKey: ["rentals", "stats", period.from, period.to],
    queryFn: () => dataProvider.getResource(`statistics/rentals?from=${period.from}&to=${period.to}`),
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["rentals"] });

  return (
    <Stack spacing={2} sx={{ p: 2, minWidth: 0 }}>
      <Title title="Оренда" />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
        <Typography variant="h5" sx={{ flex: 1 }}>Оренда інструменту</Typography>
        <TextField select size="small" label="Показати" value={status} onChange={(e) => setStatus(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="open">Тривають</MenuItem>
          <MenuItem value="closed">Закриті</MenuItem>
          <MenuItem value="cancelled">Скасовані</MenuItem>
          <MenuItem value="">Усі</MenuItem>
        </TextField>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>Нова оренда</Button>
      </Stack>

      {stats.data && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}><Tile label="Тривають" value={stats.data.open} /></Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label="Прострочено" value={stats.data.overdue} tone={stats.data.overdue > 0 ? "error.main" : undefined} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}><Tile label="Нараховано за 30 днів" value={money(stats.data.income)} /></Grid>
          <Grid size={{ xs: 6, md: 3 }}><Tile label="Отримано за 30 днів" value={money(stats.data.received)} hint="без застав" /></Grid>
        </Grid>
      )}

      {rentals.isPending && <CircularProgress size={28} />}
      {rentals.error && <Alert severity="error">{rentals.error.message}</Alert>}
      {rentals.data?.length === 0 && <Typography color="text.secondary">Оренд немає.</Typography>}
      {rentals.data?.map((rental) => <RentalCard key={rental.id} rental={rental} onChanged={refresh} />)}

      {creating && (
        <CreateDialog onClose={() => setCreating(false)} onCreated={() => { setCreating(false); refresh(); }} />
      )}
    </Stack>
  );
};
