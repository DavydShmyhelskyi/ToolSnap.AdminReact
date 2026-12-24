import { useMemo, useState } from "react";
import { Title, useDataProvider, useGetMany, useNotify } from "react-admin";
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
import { PhotoButton } from "../../components/PhotoButton";
import { AuthImage } from "../../components/AuthImage";
import { defaultPeriod } from "../statistics/period";
import { formatMoment } from "../../utils/datetime";
import { REPORT_STATUS } from "./reportStatus";
import { downloadReportsPdf } from "./reportPdf";
import { LoadMore } from "../../components/LoadMore";
import { useChunked } from "../../components/useChunked";
import { canEditHere } from "../developer/company";
import { tr } from "../../i18n";
import { EmptyState } from "../../components/EmptyState";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";

const errorText = (result, fallback) =>
  (result.data?.errors ? Object.values(result.data.errors).flat().join(" ") : null) ||
  result.message ||
  fallback;

// Перегляд фото на весь екран.
const PhotoViewer = ({ path, onClose }) => (
  <Dialog
    open
    onClose={onClose}
    maxWidth="lg"
    fullWidth
    slotProps={{ paper: { "aria-label": tr("columns.photo") } }}
  >
    <DialogContent sx={{ p: 1 }}>
      <AuthImage path={path} height="75vh" radius={4} fit="contain" />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{tr("damage.close")}</Button>
    </DialogActions>
  </Dialog>
);

// «Потрібні уточнення» без пояснення сервер не приймає — питаємо текст.
const NeedsInfoDialog = ({ busy, onClose, onSubmit }) => {
  const [text, setText] = useState("");
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{tr("WorkReportsPage.shcho_potribno_utochnyty")}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          sx={{ mt: 1 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={tr("WorkReportsPage.napr_dodaite_foto_shchytka")}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tr("WorkReportsPage.skasuvaty")}</Button>
        <Button variant="contained" disabled={busy || !text.trim()} onClick={() => onSubmit(text.trim())}>
          {tr("WorkReportsPage.nadislaty_pratsivnyku")}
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
      notify(errorText(result, tr("WorkReportsPage.ne_vdalosia_vykonaty_diiu")), { type: "error" });
      return false;
    }
    notify(success, { type: "info" });
    onChanged();
    return true;
  };

  const review = (value, text) =>
    send(
      "PATCH",
      `work-reports/${report.id}/review`,
      { status: value, comment: text ?? null },
      value === "accepted"
        ? tr("WorkReportsPage.zvit_pryiniato")
        : tr("WorkReportsPage.pratsivnyku_nadislano_zapyt_na"),
    );

  const addComment = async () => {
    if (
      await send(
        "POST",
        `work-reports/${report.id}/comments`,
        { text: comment.trim() },
        tr("WorkReportsPage.komentar_dodano"),
      )
    ) {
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
          <Chip
            size="small"
            color={status.color}
            label={status.label}
            sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
          />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {report.userName}
          {report.reviewerName &&
            tr("WorkReportsPage.rishennia", {
              reviewerName: report.reviewerName,
              v2: formatMoment(report.reviewedAt),
            })}
        </Typography>
        <Typography sx={{ my: 1.5, whiteSpace: "pre-wrap" }}>{report.note}</Typography>
        {report.editedAt && <Chip size="small" label={tr("editpolicy.revised")} />}

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {report.photos.map((photo, index) => {
            const path = `work-reports/${report.id}/photos/${photo.id}`;
            return (
              <PhotoButton
                key={photo.id}
                label={tr("damage.open_photo", { index: index + 1 })}
                onClick={() => setViewing(path)}
              >
                <AuthImage path={path} height={105} />
              </PhotoButton>
            );
          })}
        </Box>

        {report.toolIds.length > 0 && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 1, flexWrap: "wrap", rowGap: 0.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
              {tr("WorkReportsPage.instrument")}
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

        {canEditHere("work.reports") && (
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1}
            sx={{ mt: 2 }}
            alignItems={{ md: "center" }}
          >
            <TextField
              size="small"
              placeholder={tr("WorkReportsPage.komentar")}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              sx={{ flex: 1 }}
            />
            <Button disabled={busy || !comment.trim()} onClick={addComment}>
              {tr("WorkReportsPage.komentuvaty")}
            </Button>
            <Button
              color="success"
              variant={report.status === "accepted" ? "outlined" : "contained"}
              disabled={busy || report.status === "accepted"}
              onClick={() => review("accepted")}
            >
              {tr("WorkReportsPage.pryiniato")}
            </Button>
            <Button color="warning" variant="outlined" disabled={busy} onClick={() => setAskInfo(true)}>
              {tr("WorkReportsPage.potribni_utochnennia")}
            </Button>
          </Stack>
        )}
      </CardContent>

      {viewing && <PhotoViewer path={viewing} onClose={() => setViewing(null)} />}
      {askInfo && (
        <NeedsInfoDialog
          busy={busy}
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

  const reports = useChunked("work-reports", "work-reports", {
    ...Object.fromEntries(params),
    _sort: "occurredAt",
    _order: "DESC",
  });
  const locations = useQuery({
    queryKey: ["locations-all"],
    queryFn: () => dataProvider.getResource("locations"),
  });
  const users = useQuery({ queryKey: ["users-all"], queryFn: () => dataProvider.getResource("users") });
  // Назви лише тих інструментів, що є у звітах на екрані.
  const toolIds = useMemo(
    () => [...new Set(reports.rows.flatMap((report) => report.toolIds))],
    [reports.rows],
  );
  const { data: tools } = useGetMany("tools", { ids: toolIds }, { enabled: toolIds.length > 0 });
  const toolTitles = useMemo(
    () =>
      Object.fromEntries(
        (tools ?? []).map((t) => [t.id, t.serialNumber || tr("WorkReportsPage.bez_nomera")]),
      ),
    [tools],
  );

  const exportPdf = async () => {
    setExporting(true);
    try {
      const place = locations.data?.find((l) => l.id === locationId)?.name;
      await downloadReportsPdf({
        // У файл ідуть усі звіти за фільтрами, а не лише вже показані.
        reports: await dataProvider.getResource(`work-reports?${params}`),
        getBlob: dataProvider.getBlob,
        title: place ? tr("WorkReportsPage.fotozvity", { place }) : tr("WorkReportsPage.fotozvity_2"),
        filename: `fotozvity-${period.from}-${period.to}.pdf`,
      });
    } catch (error) {
      notify(tr("WorkReportsPage.ne_vdalosia_sformuvaty_pdf", { message: error.message }), { type: "error" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Stack spacing={2} sx={{ py: 2, minWidth: 0 }}>
      <Title title={tr("WorkReportsPage.fotozvity_2")} />
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
        <Box sx={{ flex: 1, display: { xs: "none", md: "block" } }} />
        <Button
          variant="outlined"
          startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdfRoundedIcon />}
          disabled={exporting || !reports.total}
          onClick={exportPdf}
        >
          {tr("WorkReportsPage.pdf_dlia_zamovnyka")}
        </Button>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField
          label={tr("WorkReportsPage.z")}
          type="date"
          size="small"
          value={period.from}
          InputLabelProps={{ shrink: true }}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, from: e.target.value }))}
        />
        <TextField
          label={tr("WorkReportsPage.po")}
          type="date"
          size="small"
          value={period.to}
          InputLabelProps={{ shrink: true }}
          onChange={(e) => e.target.value && setPeriod((p) => ({ ...p, to: e.target.value }))}
        />
        <TextField
          select
          label={tr("WorkReportsPage.ob_iekt")}
          size="small"
          value={locationId}
          sx={{ minWidth: 200 }}
          onChange={(e) => setLocationId(e.target.value)}
        >
          <MenuItem value="">{tr("WorkReportsPage.usi")}</MenuItem>
          {(locations.data ?? []).map((l) => (
            <MenuItem key={l.id} value={l.id}>
              {l.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={tr("WorkReportsPage.pratsivnyk")}
          size="small"
          value={userId}
          sx={{ minWidth: 200 }}
          onChange={(e) => setUserId(e.target.value)}
        >
          <MenuItem value="">{tr("WorkReportsPage.usi")}</MenuItem>
          {(users.data ?? []).map((u) => (
            <MenuItem key={u.id} value={u.id}>
              {u.fullName}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={tr("WorkReportsPage.status")}
          size="small"
          value={status}
          sx={{ minWidth: 200 }}
          onChange={(e) => setStatus(e.target.value)}
        >
          <MenuItem value="">{tr("WorkReportsPage.usi")}</MenuItem>
          {Object.entries(REPORT_STATUS).map(([value, s]) => (
            <MenuItem key={value} value={value}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {reports.loading && reports.total == null && <CircularProgress size={28} />}
      {reports.error && <Alert severity="error">{reports.error.message}</Alert>}
      {reports.total === 0 && (
        <EmptyState
          icon={PhotoCameraRoundedIcon}
          title={tr("WorkReportsPage.zvitiv_za_tsymy_umovamy")}
          hint={tr("empty.reports")}
        />
      )}
      {reports.rows.map((report) => (
        <ReportCard
          key={report.id}
          report={report}
          toolTitles={toolTitles}
          onChanged={() => queryClient.invalidateQueries({ queryKey: ["work-reports"] })}
        />
      ))}
      {reports.total > 0 && <LoadMore {...reports} />}
    </Stack>
  );
};
