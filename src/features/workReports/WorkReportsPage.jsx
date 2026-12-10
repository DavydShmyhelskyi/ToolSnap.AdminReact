import { useMemo, useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import { AuthImage } from "../../components/AuthImage";
import { defaultPeriod } from "../statistics/period";
import { formatMoment } from "../../utils/datetime";
import { REPORT_STATUS } from "./reportStatus";
import { downloadReportsPdf } from "./reportPdf";

const errorText = (result, fallback) =>
  (result.data?.errors ? Object.values(result.data.errors).flat().join(" ") : null) || result.message || fallback;

// Перегляд фото на весь екран.
const PhotoViewer = ({ path, onClose }) => (
  <Dialog open onClose={onClose} maxWidth="lg">
    <DialogContent sx={{ p: 1 }}>
      <AuthImage path={path} height={640} radius={4} />
    </DialogContent>
  </Dialog>
);

// «Потрібні уточнення» без пояснення сервер не приймає — питаємо текст.
const NeedsInfoDialog = ({ onClose, onSubmit }) => {
  const [text, setText] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Що потрібно уточнити?</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          sx={{ mt: 1 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Напр.: додайте фото щитка після монтажу"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button variant="contained" disabled={!text.trim()} onClick={() => onSubmit(text.trim())}>
          Надіслати працівнику
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ReportCard = ({ report, toolTitles, onChanged }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [viewing, setViewing] = useState(null);
  const [askInfo, setAskInfo] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const status = REPORT_STATUS[report.status] ?? { label: report.status, color: "default" };

  const send = async (method, path, body, success) => {
    setBusy(true);
    const result = await dataProvider.sendJson(method, path, body);
    setBusy(false);
    if (!result.ok) {
      notify(errorText(result, "Не вдалося виконати дію"), { type: "error" });
      return false;
    }
    notify(success, { type: "info" });
    onChanged();
    return true;
  };

  const review = (value, text) =>
    send("PATCH", `work-reports/${report.id}/review`, { status: value, comment: text ?? null },
      value === "accepted" ? "Звіт прийнято" : "Працівнику надіслано запит на уточнення");

  const addComment = async () => {
    if (await send("POST", `work-reports/${report.id}/comments`, { text: comment.trim() }, "Коментар додано")) {
      setComment("");
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ flex: 1 }}>
            {report.locationName} · {formatMoment(report.occurredAt)}
          </Typography>
          <Chip size="small" color={status.color} label={status.label} />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {report.userName}
          {report.reviewerName && ` · рішення: ${report.reviewerName}, ${formatMoment(report.reviewedAt)}`}
        </Typography>
        <Typography sx={{ my: 1.5, whiteSpace: "pre-wrap" }}>{report.note}</Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {report.photos.map((photo) => {
            const path = `work-reports/${report.id}/photos/${photo.id}`;
            return (
              <Box key={photo.id} sx={{ width: 140, cursor: "zoom-in" }} onClick={() => setViewing(path)}>
                <AuthImage path={path} height={105} />
              </Box>
            );
          })}
        </Box>

        {report.toolIds.length > 0 && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 1, flexWrap: "wrap", rowGap: 0.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
              Інструмент:
            </Typography>
            {report.toolIds.map((id) => (
              <Chip key={id} size="small" variant="outlined" label={toolTitles[id] ?? "—"} />
            ))}
          </Stack>
        )}

        {report.comments.length > 0 && (
          <Stack spacing={0.75} sx={{ mt: 1.5 }}>
            <Divider />
            {report.comments.map((c) => (
              <Typography key={c.id} variant="body2">
                <b>{c.authorName ?? "—"}</b>{" "}
                <Typography component="span" variant="caption" color="text.secondary">
                  {formatMoment(c.createdAt)}
                </Typography>
                <br />
                {c.text}
              </Typography>
            ))}
          </Stack>
        )}

        <Stack direction={{ xs: "column", md: "row" }} spacing={1} sx={{ mt: 2 }} alignItems={{ md: "center" }}>
          <TextField
            size="small"
            placeholder="Коментар"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            sx={{ flex: 1 }}
          />
          <Button disabled={busy || !comment.trim()} onClick={addComment}>
            Коментувати
          </Button>
          <Button
            color="success"
            variant={report.status === "accepted" ? "outlined" : "contained"}
            disabled={busy || report.status === "accepted"}
            onClick={() => review("accepted")}
          >
            Прийнято
          </Button>
          <Button color="warning" variant="outlined" disabled={busy} onClick={() => setAskInfo(true)}>
            Потрібні уточнення
          </Button>
        </Stack>
      </CardContent>

      {viewing && <PhotoViewer path={viewing} onClose={() => setViewing(null)} />}
      {askInfo && (
        <NeedsInfoDialog
          onClose={() => setAskInfo(false)}
          onSubmit={async (text) => {
            if (await review("needs_info", text)) setAskInfo(false);
          }}
        />
      )}
    </Card>
  );
};

// «Фотозвіти»: стрічка звітів із фільтрами, рішення, коментарі й PDF для замовника.
export const WorkReportsPage = () => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [period, setPeriod] = useState(defaultPeriod);
  const [status, setStatus] = useState("");
  const [locationId, setLocationId] = useState("");
  const [userId, setUserId] = useState("");
  const [exporting, setExporting] = useState(false);

  const params = new URLSearchParams({ from: period.from, to: period.to });
  if (status) params.set("status", status);
  if (locationId) params.set("locationId", locationId);
  if (userId) params.set("userId", userId);

  const reports = useQuery({
    queryKey: ["work-reports", params.toString()],
    queryFn: () => dataProvider.getResource(`work-reports?${params}`),
  });
  const locations = useQuery({ queryKey: ["locations-all"], queryFn: () => dataProvider.getResource("locations") });
  const users = useQuery({ queryKey: ["users-all"], queryFn: () => dataProvider.getResource("users") });
  const tools = useQuery({ queryKey: ["tools-all"], queryFn: () => dataProvider.getResource("tools") });

  const toolTitles = useMemo(
    () => Object.fromEntries((tools.data ?? []).map((t) => [t.id, t.serialNumber || "без номера"])),
    [tools.data],
  );

  const exportPdf = async () => {
    setExporting(true);
    try {
      const place = locations.data?.find((l) => l.id === locationId)?.name;
      await downloadReportsPdf({
        reports: reports.data,
        getBlob: dataProvider.getBlob,
        title: place ? `Фотозвіти: ${place}` : "Фотозвіти",
        filename: `fotozvity-${period.from}-${period.to}.pdf`,
      });
    } catch (error) {
      notify(`Не вдалося сформувати PDF: ${error.message}`, { type: "error" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Stack spacing={2} sx={{ p: 2, minWidth: 0 }}>
      <Title title="Фотозвіти" />
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
        <Typography variant="h5" sx={{ flex: 1 }}>
          Фотозвіти
        </Typography>
        <Button
          variant="outlined"
          startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdfRoundedIcon />}
          disabled={exporting || !reports.data?.length}
          onClick={exportPdf}
        >
          PDF для замовника
        </Button>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField label="З" type="date" size="small" value={period.from} InputLabelProps={{ shrink: true }}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, from: e.target.value }))} />
        <TextField label="По" type="date" size="small" value={period.to} InputLabelProps={{ shrink: true }}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, to: e.target.value }))} />
        <TextField select label="Об'єкт" size="small" value={locationId} sx={{ minWidth: 200 }}
          onChange={(e) => setLocationId(e.target.value)}>
          <MenuItem value="">Усі</MenuItem>
          {(locations.data ?? []).map((l) => (
            <MenuItem key={l.id} value={l.id}>{l.name}</MenuItem>
          ))}
        </TextField>
        <TextField select label="Працівник" size="small" value={userId} sx={{ minWidth: 200 }}
          onChange={(e) => setUserId(e.target.value)}>
          <MenuItem value="">Усі</MenuItem>
          {(users.data ?? []).map((u) => (
            <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
          ))}
        </TextField>
        <TextField select label="Статус" size="small" value={status} sx={{ minWidth: 200 }}
          onChange={(e) => setStatus(e.target.value)}>
          <MenuItem value="">Усі</MenuItem>
          {Object.entries(REPORT_STATUS).map(([value, s]) => (
            <MenuItem key={value} value={value}>{s.label}</MenuItem>
          ))}
        </TextField>
      </Stack>

      {reports.isPending && <CircularProgress size={28} />}
      {reports.error && <Alert severity="error">{reports.error.message}</Alert>}
      {reports.data?.length === 0 && <Typography color="text.secondary">Звітів за цими умовами немає.</Typography>}
      {reports.data?.map((report) => (
        <ReportCard
          key={report.id}
          report={report}
          toolTitles={toolTitles}
          onChanged={() => queryClient.invalidateQueries({ queryKey: ["work-reports"] })}
        />
      ))}
    </Stack>
  );
};
