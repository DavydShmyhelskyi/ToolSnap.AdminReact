import { useState } from "react";
import { useDataProvider, useNotify } from "react-admin";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import QrCode2RoundedIcon from "@mui/icons-material/QrCode2Rounded";
import { tr } from "../../i18n";
import { prettyModel, prettyTitle } from "../../utils/names";
import { loadPdfMake } from "../../utils/exportUtils";
import { MODULES, useModules } from "../modules/useModules";
import { labelsDocument, PER_SHEET } from "./toolLabels";

const LIMIT = 1000;
const ALL = { pagination: { page: 1, perPage: LIMIT }, sort: { field: "title", order: "ASC" }, filter: {} };

/** Кнопка є, лише коли компанія ввімкнула QR («Налаштування → Модулі»). */
export const LabelsButton = (props) => {
  const { isEnabled } = useModules();
  return isEnabled(MODULES.toolQr) ? <PrintLabels {...props} /> : null;
};

/**
 * Друк QR-наліпок. tool — одна наліпка з картки; без нього — увесь список із тими самими
 * фільтрами, що й на екрані, а не лише завантажені рядки.
 */
const PrintLabels = ({ tool, filter = {}, total }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState("0");
  const [busy, setBusy] = useState(false);

  const skip = Number(used);
  const valid = Number.isInteger(skip) && skip >= 0 && skip < PER_SHEET;

  const print = async () => {
    setBusy(true);
    try {
      const [tools, models, types, pdfMake] = await Promise.all([
        tool
          ? [tool]
          : dataProvider
              .getList("tools", {
                ...ALL,
                filter,
                sort: { field: "serialNumber", order: "ASC" },
              })
              .then((r) => r.data),
        dataProvider.getList("models", ALL).then((r) => new Map(r.data.map((m) => [m.id, m.title]))),
        dataProvider.getList("tool-types", ALL).then((r) => new Map(r.data.map((t) => [t.id, t.title]))),
        loadPdfMake(),
      ]);
      const labels = tools.map((t) => {
        const model = prettyModel(models.get(t.modelId));
        return {
          id: t.id,
          title: t.nickname || model || prettyTitle(types.get(t.toolTypeId)),
          note: t.nickname ? model : prettyTitle(types.get(t.toolTypeId)),
          serial: t.serialNumber,
        };
      });
      await pdfMake.createPdf(labelsDocument(labels, skip)).download("toolsnap-qr.pdf");
      setOpen(false);
    } catch (error) {
      notify(error?.message || tr("ExportButton.ne_vdalosia_sformuvaty_fail"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const count = tool ? 1 : Math.min(total ?? 0, LIMIT);
  if (count === 0) return null;

  return (
    <>
      {tool ? (
        <Button
          size="small"
          variant="outlined"
          startIcon={<QrCode2RoundedIcon />}
          onClick={() => setOpen(true)}
        >
          {tr("labels.button")}
        </Button>
      ) : (
        // У списку — лише піктограма: з підписом фільтри переходили б у другий рядок.
        <Tooltip title={tr("labels.title")}>
          <IconButton color="primary" aria-label={tr("labels.title")} onClick={() => setOpen(true)}>
            <QrCode2RoundedIcon />
          </IconButton>
        </Tooltip>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="labels-title"
      >
        <DialogTitle id="labels-title">{tr("labels.title")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography>{tr("labels.count", { count })}</Typography>
            <Typography variant="body2" color="text.secondary">
              {tr("labels.hint")}
            </Typography>
            <TextField
              type="number"
              label={tr("labels.used")}
              value={used}
              onChange={(e) => setUsed(e.target.value)}
              error={!valid}
              helperText={tr("labels.used_hint", { max: PER_SHEET - 1 })}
              slotProps={{ htmlInput: { min: 0, max: PER_SHEET - 1 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{tr("labels.cancel")}</Button>
          <Button
            variant="contained"
            onClick={print}
            disabled={busy || !valid}
            startIcon={busy ? <CircularProgress size={18} /> : null}
          >
            {tr("labels.download")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
