import { useState } from "react";
import { Title, useDataProvider, useNotify, useRefresh } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import { EmptyState } from "../../components/EmptyState";
import { QueryState } from "../../components/QueryState";
import { SessionPhotos } from "../../components/SessionPhotos";
import { Curtain, Hint } from "../damage/PhotoCompare";
import { attentionText } from "../../utils/attention";
import { formatMoment } from "../../utils/datetime";
import { tr } from "../../i18n";

const FILTERS = ["open", "unverified", "all"];
const isOpen = (check) => check.status === "attention" && !check.decision;
const notChecked = (check) =>
  check.status === "unverified" || (check.status === "waiting" && check.waitReason !== "queue");

const toolOf = (check) => [check.toolTitle ?? "—", check.serialNumber].filter(Boolean).join(" · ");

/** Колір завжди з текстом: [колір, ключ перекладу]. */
const stateOf = (check) => {
  if (check.decision) return ["default", `photoCheck.${check.decision}`];
  if (check.mismatch) return ["error", "photoCheck.mismatch"];
  if (check.damaged) return ["warning", "photoCheck.damaged"];
  if (check.status === "clean") return ["success", "photoCheck.clean"];
  if (check.status === "waiting") return ["default", `photoCheck.wait.${check.waitReason ?? "queue"}`];
  return ["default", "photoCheck.unknown"];
};

const State = ({ check }) => {
  const [color, label] = stateOf(check);
  return (
    <Chip
      size="small"
      color={color}
      label={tr(label)}
      sx={{ height: "auto", "& .MuiChip-label": { whiteSpace: "normal", py: 0.25 } }}
    />
  );
};

const CheckDialog = ({ check, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const decide = async (confirmed) => {
    setBusy(true);
    const result = await dataProvider.sendJson("PATCH", `photo-checks/${check.id}/decide`, {
      confirmed,
      note: note.trim() || null,
    });
    setBusy(false);
    if (!result.ok) return notify(result.message, { type: "error" });
    notify(tr("damage.saved"), { type: "success" });
    onClose(true);
  };

  return (
    <Dialog open onClose={() => onClose(false)} maxWidth="md" fullWidth>
      <DialogTitle>{toolOf(check)}</DialogTitle>
      <DialogContent sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="body2" color="text.secondary">
          {[attentionText({ action: check.action }), check.userName, formatMoment(check.createdAt)]
            .filter(Boolean)
            .join(" · ")}
        </Typography>
        <Box>
          <State check={check} />
        </Box>
        {check.mismatch && (
          <Alert severity="error">
            {tr("photoCheck.mismatch_text", { tool: check.toolTitle ?? "—", seen: check.seenTool ?? "—" })}
          </Alert>
        )}
        {check.comparable != null && <Hint result={check} />}
        {check.previousSessionId ? (
          <Curtain before={check.previousSessionId} after={check.photoSessionId} />
        ) : (
          <Typography variant="body2" color="text.secondary">
            {tr("photoCheck.no_previous")}
          </Typography>
        )}
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <SessionPhotos sessionId={check.previousSessionId} label={tr("photoCheck.before")} />
          <SessionPhotos sessionId={check.photoSessionId} label={tr("photoCheck.after")} />
        </Box>
        {check.decision && (
          <Typography variant="body2">
            {tr("photoCheck.decided_by", {
              decision: tr(`photoCheck.${check.decision}`),
              name: check.decidedByName ?? "—",
              date: formatMoment(check.decidedAt),
            })}
            {check.decisionNote ? `. ${check.decisionNote}` : ""}
          </Typography>
        )}
        {isOpen(check) && (
          <TextField
            size="small"
            label={tr("damage.note")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        )}
        <Typography variant="caption" color="text.secondary">
          {tr("photoCheck.hint")}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose(false)}>{tr("damage.close")}</Button>
        {isOpen(check) && (
          <>
            <Button variant="outlined" onClick={() => decide(false)} disabled={busy}>
              {tr("photoCheck.reject")}
            </Button>
            <Button variant="contained" onClick={() => decide(true)} disabled={busy}>
              {tr("photoCheck.confirm")}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

/** Перевірки фото видач і повернень: ШІ підказує, рішення — за адміністрацією. */
export const PhotoChecksPage = () => {
  const dataProvider = useDataProvider();
  const refresh = useRefresh();
  const [filter, setFilter] = useState("open");
  const [opened, setOpened] = useState(null);
  const checks = useQuery({
    queryKey: ["photo-checks", filter === "open"],
    queryFn: async () => {
      const rows = await dataProvider.getResource(`photo-checks?open=${filter === "open"}`);
      return Array.isArray(rows) ? rows : [];
    },
  });
  const rows = (checks.data ?? []).filter((c) => filter !== "unverified" || notChecked(c));

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("photoCheck.title")} />
      <Typography variant="body2" color="text.secondary">
        {tr("photoCheck.hint")}
      </Typography>
      <TextField
        select
        size="small"
        sx={{ width: 240, maxWidth: "100%" }}
        label={tr("photoCheck.show")}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        {FILTERS.map((f) => (
          <MenuItem key={f} value={f}>
            {tr(`photoCheck.${f}`)}
          </MenuItem>
        ))}
      </TextField>
      <QueryState query={checks} />
      {checks.data && rows.length === 0 && (
        <EmptyState
          icon={FactCheckRoundedIcon}
          title={tr("photoCheck.none")}
          hint={filter === "open" ? tr("photoCheck.none_open") : undefined}
        />
      )}
      {rows.length > 0 && (
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: "none",
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
          }}
        >
          {rows.map((check) => (
            <Card key={check.id} component="li">
              <CardActionArea
                onClick={() => setOpened(check)}
                sx={{
                  p: 2,
                  height: "100%",
                  display: "grid",
                  gap: 0.75,
                  gridTemplateColumns: "minmax(0, 1fr)",
                  justifyContent: "stretch",
                  alignContent: "start",
                  textAlign: "start",
                }}
              >
                <Typography sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>{toolOf(check)}</Typography>
                <Box>
                  <State check={check} />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {attentionText({ action: check.action })} · {check.userName ?? "—"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatMoment(check.createdAt)}
                </Typography>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
      {opened && (
        <CheckDialog
          check={opened}
          onClose={(changed) => {
            setOpened(null);
            // Разом із лічильниками меню й дзвіночка.
            if (changed) refresh();
          }}
        />
      )}
    </Box>
  );
};
