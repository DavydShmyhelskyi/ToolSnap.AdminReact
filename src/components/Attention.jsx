import { useState } from "react";
import { useDataProvider, useGetList, useNotify, useRecordContext, useRefresh } from "react-admin";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { ATTENTION_CODES, ATTENTION_SEVERITIES, attentionText } from "../utils/attention";
import { QueryState } from "./QueryState";
import { tr } from "../i18n";
import { formatMoment } from "../utils/datetime";

// Позначки «потребує уваги»: колір завжди з текстом, «Перевірено» прибирає
// позначку зі списку, але в картці лишається, хто, коли й що написав.
const SEVERITY_COLOR = { red: "error", orange: "warning", yellow: "warning", gray: "default" };

const useFlags = () =>
  useGetList("attention-flags", { pagination: { page: 1, perPage: 1000 } }, { staleTime: 15000 });

const FlagChip = ({ flag, onClick }) => (
  <Chip
    size="small"
    label={ATTENTION_CODES[flag.code] ?? flag.code}
    color={SEVERITY_COLOR[flag.severity] ?? "default"}
    variant={flag.severity === "yellow" ? "outlined" : "filled"}
    title={ATTENTION_SEVERITIES[flag.severity]}
    onClick={onClick}
  />
);

const FlagRow = ({ flag, onReviewed }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const review = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`attention-flags/${flag.id}/review`, {
        comment: comment.trim() || null,
      });
      notify(tr("Attention.poznachku_perevireno"), { type: "success" });
      refresh();
      onReviewed?.();
    } catch (error) {
      notify(error.message || tr("Attention.ne_vdalosia_zberehty"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 0.5, py: 1, borderBottom: 1, borderColor: "divider" }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
        <FlagChip flag={flag} />
        <Typography variant="body2">{attentionText(flag)}</Typography>
      </Box>
      {flag.reviewedAt ? (
        <Typography variant="body2" color="text.secondary">
          {tr("Attention.perevireno")} {formatMoment(flag.reviewedAt)}
          {flag.reviewedByName ? `, ${flag.reviewedByName}` : ""}
          {flag.reviewComment ? `: ${flag.reviewComment}` : ""}
        </Typography>
      ) : (
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            size="small"
            fullWidth
            label={tr("Attention.komentar_neobov_iazkovo")}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
          <Button variant="outlined" size="small" onClick={review} disabled={busy}>
            {tr("Attention.perevireno")}
          </Button>
        </Box>
      )}
    </Box>
  );
};

// Усі позначки запису (і перевірені) з кнопкою «Перевірено».
export const AttentionPanel = ({ subjectType, subjectId, hideEmpty = false }) => {
  const flagsQuery = useFlags();
  const { data } = flagsQuery;
  const flags = (data ?? []).filter((f) => f.subjectType === subjectType && f.subjectId === subjectId);

  if (hideEmpty && flags.length === 0) return null;
  if (!data) return <QueryState query={{ ...flagsQuery, isError: Boolean(flagsQuery.error) }} />;
  if (flags.length === 0) return <Typography variant="body2">{tr("Attention.poznachok_nemaie")}</Typography>;

  return (
    <Box>
      {flags.map((flag) => (
        <FlagRow key={flag.id} flag={flag} />
      ))}
    </Box>
  );
};

// Колонка списку: неперевірені позначки; дотик відкриває всі позначки запису.
export const AttentionField = ({ subjectType }) => {
  const record = useRecordContext();
  const { data } = useFlags();
  const [open, setOpen] = useState(false);
  if (!record) return null;

  const mine = (data ?? []).filter((f) => f.subjectType === subjectType && f.subjectId === record.id);
  const pending = mine.filter((f) => !f.reviewedAt && f.code !== "verify_pending");
  if (mine.length === 0) return <span>—</span>;

  return (
    <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }} onClick={(e) => e.stopPropagation()}>
      {pending.map((flag) => (
        <FlagChip key={flag.id} flag={flag} onClick={() => setOpen(true)} />
      ))}
      {pending.length === 0 && (
        <Button size="small" onClick={() => setOpen(true)}>
          {tr("Attention.perevireno")}
        </Button>
      )}
      {open && (
        <Dialog open onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>{tr("Attention.poznachky")}</DialogTitle>
          <DialogContent>
            <AttentionPanel subjectType={subjectType} subjectId={record.id} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>{tr("Attention.zakryty")}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};
