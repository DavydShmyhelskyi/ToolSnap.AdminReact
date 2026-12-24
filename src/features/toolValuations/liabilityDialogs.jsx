import { useEffect, useState } from "react";
import { useDataProvider, useNotify, useRefresh } from "react-admin";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { ACTIONS, VALUATIONS_RESOURCE, depreciatedValue, useBlobUrl } from "./liabilityApi";
import { dateLocale, tr } from "../../i18n";
import { formatNumber } from "../../utils/datetime";

/** Перегляд квитанції або фото поверх поточної сторінки. */
export const FilePreviewDialog = ({ file, onClose }) => {
  const { url, failed } = useBlobUrl(file?.path);
  if (!file) return null;

  const isPdf = file.contentType === "application/pdf";
  // HEIC браузер показати не вміє — лишаємо лише завантаження.
  const isHeic = file.contentType === "image/heic";

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{file.name}</DialogTitle>
      <DialogContent>
        {failed && (
          <Typography color="error">{tr("liabilityDialogs.ne_vdalosia_zavantazhyty_fail")}</Typography>
        )}
        {!failed && !url && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        )}
        {url && isPdf && (
          <Box
            component="iframe"
            src={`${url}#navpanes=0`}
            title={file.name}
            sx={{ width: "100%", height: "70vh", border: 0 }}
          />
        )}
        {url && isHeic && <Typography>{tr("liabilityDialogs.brauzer_ne_pokazuie_heic")}</Typography>}
        {url && !isPdf && !isHeic && (
          <Box
            component="img"
            src={url}
            alt={file.name}
            sx={{ display: "block", maxWidth: "100%", maxHeight: "70vh", mx: "auto" }}
          />
        )}
      </DialogContent>
      <DialogActions>
        {url && (
          <Button component="a" href={url} download={file.name}>
            {tr("liabilityDialogs.zavantazhyty")}
          </Button>
        )}
        <Button onClick={onClose} variant="contained">
          {tr("liabilityDialogs.zakryty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const currentAmount = (record) => record.compensationAmount ?? record.priceAtAssignment;

/** Діалог дії над записом. Монтується лише коли дію обрано. */
export const ActionDialog = ({ action, record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [amount, setAmount] = useState(() => (action.emptyAmount ? "" : currentAmount(record)));
  // Момент відкриття вікна: від нього рахується знос.
  const [openedAt] = useState(() => Date.now());
  const [note, setNote] = useState(() => (action.keepNote ? (record.note ?? "") : ""));
  const [busy, setBusy] = useState(false);

  const amountInvalid = action.withAmount && (amount === "" || Number(amount) < 0);

  const submit = async () => {
    setBusy(true);
    try {
      await action.run(dataProvider, record, { amount: Number(amount), note });
      notify(action.success, { type: "success" });
      onClose();
      refresh();
    } catch (error) {
      notify(error.message || tr("liabilityDialogs.ne_vdalosia_vykonaty_diiu"), { type: "error" });
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{action.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {action.hint && (
            <Typography variant="body2" color="text.secondary">
              {action.hint}
            </Typography>
          )}

          {action.withAmount && (
            <TextField
              label={tr("liabilityDialogs.suma")}
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              helperText={tr("liabilityDialogs.tsina_na_moment_vydachi", {
                priceAtAssignment: formatNumber(record.priceAtAssignment),
              })}
              size="small"
              required={action.emptyAmount}
              fullWidth
            />
          )}
          {action.emptyAmount && (
            <Button
              onClick={() =>
                setAmount(
                  action === ACTIONS.lost ? depreciatedValue(record, openedAt) : record.priceAtAssignment,
                )
              }
            >
              {action === ACTIONS.lost
                ? tr("liabilityDialogs.povna_tsina_z_znosom")
                : tr("damage.full_price")}
            </Button>
          )}

          {!action.noNote && (
            <TextField
              label={tr("liabilityDialogs.prymitka")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              size="small"
              multiline
              minRows={2}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
              fullWidth
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {tr("liabilityDialogs.skasuvaty")}
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          color={action === ACTIONS.delete ? "error" : "primary"}
          disabled={busy || amountInvalid}
        >
          {action === ACTIONS.delete ? tr("liabilityDialogs.vydalyty") : tr("liabilityDialogs.pidtverdyty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

/** Ручне додавання боргу: за конкретною видачею інструмента. */
export const CreateLiabilityDialog = ({ onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [options, setOptions] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [lost, setLost] = useState(false);
  const [amount, setAmount] = useState("");
  const [openedAt] = useState(() => Date.now());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      dataProvider.getResource("tool-assignments"),
      dataProvider.getResource("tools"),
      dataProvider.getResource("users"),
      dataProvider.getResource(VALUATIONS_RESOURCE),
    ])
      .then(([assignments, tools, users, liabilities]) => {
        if (cancelled) return;
        const toolById = new Map(tools.map((t) => [t.id, t]));
        const userById = new Map(users.map((u) => [u.id, u]));
        // Видачу з уже оформленим боргом удруге не пропонуємо.
        const busyIds = new Set(liabilities.filter((l) => l.isOpen).map((l) => l.toolAssignmentId));

        setOptions(
          assignments
            .filter((a) => !busyIds.has(a.id) && !a.cancelledAt)
            .sort((a, b) => b.takenAt.localeCompare(a.takenAt))
            .map((a) => ({
              id: a.id,
              price: toolById.get(a.toolId)?.price ?? 0,
              takenAt: a.takenAt,
              label: [
                toolById.get(a.toolId)?.serialNumber ?? tr("liabilityDialogs.bez_nomera"),
                userById.get(a.userId)?.fullName ?? "—",
                new Date(a.takenAt).toLocaleDateString(dateLocale()),
              ].join(" · "),
            })),
        );
      })
      .catch((error) => {
        if (cancelled) return;
        // Без списку видач борг не додати: не лишаємо вічне «завантаження».
        setOptions([]);
        notify(error.message, { type: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [dataProvider, notify]);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.create(VALUATIONS_RESOURCE, {
        data: {
          toolAssignmentId: assignment.id,
          lost,
          compensationAmount: Number(amount),
          note: note || null,
        },
      });
      notify(tr("liabilityDialogs.borh_dodano"), { type: "success" });
      onClose();
      refresh();
    } catch (error) {
      notify(error.message, { type: "error" });
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{tr("liabilityDialogs.dodaty_borh")}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Autocomplete
            options={options ?? []}
            loading={options === null}
            value={assignment}
            onChange={(_, value) => {
              setAssignment(value);
              setAmount("");
            }}
            getOptionKey={(option) => option.id}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField
                {...params}
                label={tr("liabilityDialogs.vydacha_instrument_pratsivnyk_data")}
                size="small"
              />
            )}
          />
          <TextField
            select
            label={tr("liabilityDialogs.prychyna")}
            value={lost ? "lost" : "damaged"}
            onChange={(e) => setLost(e.target.value === "lost")}
            size="small"
          >
            <MenuItem value="damaged">{tr("liabilityDialogs.poshkodzheno")}</MenuItem>
            <MenuItem value="lost">{tr("liabilityDialogs.vtracheno")}</MenuItem>
          </TextField>
          <TextField
            label={tr("liabilityDialogs.suma")}
            type="number"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            helperText={
              assignment
                ? tr("liabilityDialogs.tsina_instrumenta", { price: formatNumber(assignment.price) })
                : ""
            }
            size="small"
          />
          {assignment && (
            <Button
              onClick={() =>
                setAmount(
                  lost
                    ? depreciatedValue(
                        { priceAtAssignment: assignment.price, assignedAt: assignment.takenAt },
                        openedAt,
                      )
                    : assignment.price,
                )
              }
            >
              {lost ? tr("liabilityDialogs.povna_tsina_z_znosom") : tr("damage.full_price")}
            </Button>
          )}
          <TextField
            label={tr("liabilityDialogs.prymitka")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            size="small"
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {tr("liabilityDialogs.skasuvaty")}
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          disabled={busy || !assignment || amount === "" || Number(amount) < 0}
        >
          {tr("liabilityDialogs.dodaty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
