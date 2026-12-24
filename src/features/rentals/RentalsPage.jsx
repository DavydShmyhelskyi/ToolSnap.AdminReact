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
import { formatMoment, toLocalInput } from "../../utils/datetime";
import { dateLocale, tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";
import { EmptyState } from "../../components/EmptyState";
import HandshakeRoundedIcon from "@mui/icons-material/HandshakeRounded";
import { prettyModel } from "../../utils/names";

const money = (value) =>
  tr("RentalsPage.hrn", {
    v1: Number(value ?? 0).toLocaleString(dateLocale(), { maximumFractionDigits: 2 }),
  });

const STATUS = {
  open: { label: tr("RentalsPage.tryvaie"), color: "info" },
  closed: { label: tr("RentalsPage.zakryta"), color: "success" },
  cancelled: { label: tr("RentalsPage.skasovana"), color: "default" },
};

const PAYMENT_KIND = {
  prepayment: tr("RentalsPage.peredoplata"),
  final: tr("RentalsPage.oplata"),
  deposit_in: tr("RentalsPage.zastava_vnesena"),
  deposit_out: tr("RentalsPage.zastava_povernuta"),
};

const errorText = (result, fallback) =>
  result.message ||
  (result.data?.errors ? Object.values(result.data.errors).flat().join(" ") : null) ||
  fallback;

const useSend = (onDone) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
  const send = async (method, path, body, success) => {
    setBusy(true);
    const result = await dataProvider.sendJson(method, path, body);
    setBusy(false);
    if (!result.ok) {
      notify(errorText(result, tr("RentalsPage.ne_vdalosia_vykonaty_diiu")), { type: "error" });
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
  const toolLabel = (t) => `${t.serialNumber || tr("RentalsPage.bez_nomera")}`;

  const submit = async () => {
    let renterId = renter?.id;
    if (!renterId) {
      const created = await send("POST", "renters", newRenter);
      if (!created) return;
      renterId = created.id;
      // Клієнт уже записаний: якщо оренду відхилять, друга спроба не створить його вдруге.
      setRenter(created);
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
      tr("RentalsPage.orendu_oformleno"),
    );
    if (rental) onCreated();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{tr("RentalsPage.nova_orenda")}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Autocomplete
            options={renters.data ?? []}
            getOptionLabel={(r) => (r.phone ? `${r.name} · ${r.phone}` : r.name)}
            value={renter}
            onChange={(_, v) => setRenter(v)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={tr("RentalsPage.kliient")}
                helperText={tr("RentalsPage.abo_zapovnit_novoho_kliienta")}
              />
            )}
          />
          {!renter && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <TextField
                label={tr("RentalsPage.novyi_kliient")}
                value={newRenter.name}
                sx={{ flex: 2 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, name: e.target.value }))}
              />
              <TextField
                label={tr("RentalsPage.telefon")}
                value={newRenter.phone}
                sx={{ flex: 1 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, phone: e.target.value }))}
              />
              <TextField
                label={tr("RentalsPage.dokument")}
                value={newRenter.documentNote}
                sx={{ flex: 1 }}
                onChange={(e) => setNewRenter((r) => ({ ...r, documentNote: e.target.value }))}
              />
            </Stack>
          )}

          <Autocomplete
            options={(tools.data ?? []).filter((t) => !chosen.has(t.id))}
            getOptionLabel={toolLabel}
            value={null}
            onChange={(_, t) => t && setItems((list) => [...list, { tool: t, dailyPrice: "" }])}
            renderInput={(params) => (
              <TextField
                {...params}
                label={tr("RentalsPage.dodaty_instrument")}
                helperText={tr("RentalsPage.instrument_na_rukakh_u")}
              />
            )}
          />
          {items.map((item, index) => (
            <Stack key={item.tool.id} direction="row" spacing={1} alignItems="center">
              <Typography sx={{ flex: 1 }}>{toolLabel(item.tool)}</Typography>
              <TextField
                size="small"
                type="number"
                label={tr("RentalsPage.tsina_za_dobu_hrn")}
                value={item.dailyPrice}
                sx={{ width: 180 }}
                onChange={(e) =>
                  setItems((list) =>
                    list.map((x, i) => (i === index ? { ...x, dailyPrice: e.target.value } : x)),
                  )
                }
              />
              <IconButton
                aria-label={tr("RentalsPage.prybraty")}
                onClick={() => setItems((list) => list.filter((_, i) => i !== index))}
              >
                <DeleteOutlineRoundedIcon />
              </IconButton>
            </Stack>
          ))}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField
              label={tr("RentalsPage.povernuty_do")}
              type="datetime-local"
              value={dueAt}
              InputLabelProps={{ shrink: true }}
              onChange={(e) => setDueAt(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              label={tr("RentalsPage.zastava_hrn")}
              type="number"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              label={tr("RentalsPage.peredoplata_hrn")}
              type="number"
              value={prepayment}
              onChange={(e) => setPrepayment(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Stack>
          <TextField
            label={tr("RentalsPage.prymitka")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            multiline
          />
          <Typography variant="body2" color="text.secondary">
            {tr("RentalsPage.pochatok_zaraz_narakhuvannia_za")}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("RentalsPage.skasuvaty")}</Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={
            busy ||
            !dueAt ||
            items.length === 0 ||
            (!renter && !newRenter.name.trim()) ||
            items.some((i) => i.dailyPrice === "")
          }
        >
          {tr("RentalsPage.oformyty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ReturnDialog = ({ item, busy, onClose, onSubmit }) => {
  const [damaged, setDamaged] = useState(false);
  const [note, setNote] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {tr("RentalsPage.pryiniaty")} {item.serialNumber}
      </DialogTitle>
      <DialogContent>
        <FormControlLabel
          control={<Checkbox checked={damaged} onChange={(e) => setDamaged(e.target.checked)} />}
          label={tr("RentalsPage.poshkodzheno")}
        />
        {damaged && (
          <TextField
            fullWidth
            multiline
            minRows={2}
            label={tr("RentalsPage.shcho_poshkodzheno")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("RentalsPage.skasuvaty")}</Button>
        <Button
          variant="contained"
          disabled={busy || (damaged && !note.trim())}
          onClick={() => onSubmit({ damaged, damageNote: damaged ? note.trim() : null })}
        >
          {tr("RentalsPage.pryiniaty_2")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CloseDialog = ({ rental, busy, onClose, onSubmit }) => {
  const [finalPayment, setFinalPayment] = useState(String(Math.max(0, rental.balance)));
  const [depositReturned, setDepositReturned] = useState(String(rental.depositHeld));
  const [note, setNote] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{tr("RentalsPage.rozrakhunok")}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            {tr("RentalsPage.narakhovano")} <b>{money(rental.charge)}</b> {tr("RentalsPage.splacheno")}{" "}
            {money(rental.paid)} {tr("RentalsPage.do_splaty")} <b>{money(rental.balance)}</b>
          </Typography>
          <TextField
            label={tr("RentalsPage.otrymano_zaraz_hrn")}
            type="number"
            value={finalPayment}
            onChange={(e) => setFinalPayment(e.target.value)}
          />
          <TextField
            label={tr("RentalsPage.povernuty_zastavu_hrn")}
            type="number"
            value={depositReturned}
            onChange={(e) => setDepositReturned(e.target.value)}
            helperText={tr("RentalsPage.vneseno_mensha_suma_reshtu", { v1: money(rental.depositHeld) })}
          />
          <TextField
            label={tr("RentalsPage.prymitka")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            multiline
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("RentalsPage.skasuvaty")}</Button>
        <Button
          variant="contained"
          disabled={busy}
          onClick={() =>
            onSubmit({
              finalPayment: Number(finalPayment) || 0,
              depositReturned: Number(depositReturned) || 0,
              note: note || null,
            })
          }
        >
          {tr("RentalsPage.zakryty_orendu")}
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
              <Typography component="span" color="text.secondary">
                {" "}
                · {rental.renterPhone}
              </Typography>
            )}
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            {rental.isOverdue && <Chip size="small" color="error" label={tr("RentalsPage.prostrocheno")} />}
            <Chip size="small" color={status.color} label={status.label} />
          </Box>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {formatMoment(rental.startsAt)} — {formatMoment(rental.dueAt)}
          {rental.closedAt && tr("RentalsPage.zakryto", { v1: formatMoment(rental.closedAt) })}
          {rental.note && ` · ${rental.note}`}
        </Typography>

        <Box sx={{ overflowX: "auto", width: 0, minWidth: "100%" }}>
          <Table size="small" sx={{ mt: 1 }}>
            <TableHead>
              <TableRow>
                <TableCell>{tr("RentalsPage.instrument")}</TableCell>
                <TableCell align="right">{tr("RentalsPage.za_dobu")}</TableCell>
                <TableCell align="right">{tr("RentalsPage.dib")}</TableCell>
                <TableCell align="right">{tr("RentalsPage.suma")}</TableCell>
                <TableCell>{tr("RentalsPage.stan")}</TableCell>
                <TableCell>
                  <HiddenLabel id="actions" />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rental.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {item.serialNumber}{" "}
                    {item.toolTitle && (
                      <Typography component="span" variant="caption" color="text.secondary">
                        {prettyModel(item.toolTitle)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">{money(item.dailyPrice)}</TableCell>
                  <TableCell align="right">{item.days}</TableCell>
                  <TableCell align="right">{money(item.charge)}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {item.handedOverAt ? (
                        <Chip
                          size="small"
                          label={tr("RentalsPage.vydano")}
                          onClick={
                            item.hasHandoverPhoto
                              ? () => setPhoto(`rentals/${rental.id}/items/${item.id}/photos/handover`)
                              : undefined
                          }
                        />
                      ) : null}
                      {item.returnedAt ? (
                        <Chip
                          size="small"
                          color={item.isDamaged ? "warning" : "success"}
                          label={
                            item.isDamaged
                              ? tr("RentalsPage.poshkodzheno_2", { damageNote: item.damageNote })
                              : tr("RentalsPage.povernuto")
                          }
                          onClick={
                            item.hasReturnPhoto
                              ? () => setPhoto(`rentals/${rental.id}/items/${item.id}/photos/return`)
                              : undefined
                          }
                        />
                      ) : null}
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {open && !item.handedOverAt && !item.returnedAt && (
                      <Button
                        size="small"
                        disabled={busy}
                        onClick={() =>
                          send(
                            "POST",
                            `rentals/${rental.id}/items/${item.id}/handover`,
                            {},
                            tr("RentalsPage.poznacheno_iak_vydane"),
                          )
                        }
                      >
                        {tr("RentalsPage.vydano_2")}
                      </Button>
                    )}
                    {open && !item.returnedAt && (
                      <Button size="small" disabled={busy} onClick={() => setReturning(item)}>
                        {tr("RentalsPage.pryiniaty_2")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ mt: 1.5 }}
          alignItems={{ md: "center" }}
        >
          <Typography sx={{ flex: 1 }} variant="body2">
            {tr("RentalsPage.narakhovano_2")} <b>{money(rental.charge)}</b> {tr("RentalsPage.splacheno_2")}{" "}
            {money(rental.paid)} {tr("RentalsPage.do_splaty_2")} <b>{money(rental.balance)}</b>{" "}
            {tr("RentalsPage.zastava_v_kompanii")} {money(rental.depositHeld)}
          </Typography>
          {open && (
            <>
              <Button
                color="inherit"
                disabled={busy || rental.items.some((i) => i.handedOverAt || i.returnedAt)}
                onClick={() =>
                  send("POST", `rentals/${rental.id}/cancel`, {}, tr("RentalsPage.orendu_skasovano"))
                }
              >
                {tr("RentalsPage.skasuvaty")}
              </Button>
              <Button variant="contained" disabled={busy || !allReturned} onClick={() => setClosing(true)}>
                {tr("RentalsPage.rozrakhuvaty_i_zakryty")}
              </Button>
            </>
          )}
        </Stack>
        {rental.payments.length > 0 && (
          <Typography variant="caption" color="text.secondary">
            {rental.payments
              .map((p) => `${PAYMENT_KIND[p.kind] ?? p.kind}: ${money(p.amount)} (${formatMoment(p.paidAt)})`)
              .join(" · ")}
          </Typography>
        )}
      </CardContent>

      {returning && (
        <ReturnDialog
          item={returning}
          busy={busy}
          onClose={() => setReturning(null)}
          onSubmit={async (body) => {
            if (
              await send(
                "POST",
                `rentals/${rental.id}/items/${returning.id}/return`,
                body,
                tr("RentalsPage.instrument_pryiniato"),
              )
            )
              setReturning(null);
          }}
        />
      )}
      {closing && (
        <CloseDialog
          rental={rental}
          busy={busy}
          onClose={() => setClosing(false)}
          onSubmit={async (body) => {
            if (await send("POST", `rentals/${rental.id}/close`, body, tr("RentalsPage.orendu_zakryto")))
              setClosing(false);
          }}
        />
      )}
      {photo && (
        <Dialog
          open
          onClose={() => setPhoto(null)}
          maxWidth="md"
          fullWidth
          slotProps={{ paper: { "aria-label": tr("columns.photo") } }}
        >
          <DialogContent sx={{ p: 1 }}>
            <AuthImage path={photo} height="70vh" fit="contain" />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPhoto(null)}>{tr("damage.close")}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Card>
  );
};

const Tile = ({ label, value, hint, tone }) => (
  <Card variant="outlined" sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography component="p" variant="h5" color={tone}>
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
    <Stack spacing={2} sx={{ py: 2, minWidth: 0 }}>
      <Title title={tr("RentalsPage.orenda")} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
        <Box sx={{ flex: 1, display: { xs: "none", sm: "block" } }} />
        <TextField
          select
          size="small"
          label={tr("RentalsPage.pokazaty")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="open">{tr("RentalsPage.tryvaiut")}</MenuItem>
          <MenuItem value="closed">{tr("RentalsPage.zakryti")}</MenuItem>
          <MenuItem value="cancelled">{tr("RentalsPage.skasovani")}</MenuItem>
          <MenuItem value="">{tr("RentalsPage.usi")}</MenuItem>
        </TextField>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
          {tr("RentalsPage.nova_orenda")}
        </Button>
      </Stack>

      {stats.data && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label={tr("RentalsPage.tryvaiut")} value={stats.data.open} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile
              label={tr("RentalsPage.prostrocheno_2")}
              value={stats.data.overdue}
              tone={stats.data.overdue > 0 ? "error.main" : undefined}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile label={tr("RentalsPage.narakhovano_za_30_dniv")} value={money(stats.data.income)} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Tile
              label={tr("RentalsPage.otrymano_za_30_dniv")}
              value={money(stats.data.received)}
              hint={tr("RentalsPage.bez_zastav")}
            />
          </Grid>
        </Grid>
      )}

      {rentals.isPending && <CircularProgress size={28} />}
      {rentals.error && <Alert severity="error">{rentals.error.message}</Alert>}
      {rentals.data?.length === 0 && (
        <EmptyState
          icon={HandshakeRoundedIcon}
          title={tr("RentalsPage.orend_nemaie")}
          hint={tr("empty.rentals")}
          action={
            <Button variant="outlined" onClick={() => setCreating(true)}>
              {tr("RentalsPage.nova_orenda")}
            </Button>
          }
        />
      )}
      {rentals.data?.map((rental) => (
        <RentalCard key={rental.id} rental={rental} onChanged={refresh} />
      ))}

      {creating && (
        <CreateDialog
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            refresh();
          }}
        />
      )}
    </Stack>
  );
};
