import { useState } from "react";
import { Title, useDataProvider, useGetMany, useNotify } from "react-admin";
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
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { PhotoButton } from "../../components/PhotoButton";
import { AuthImage } from "../../components/AuthImage";
import { LoadMore } from "../../components/LoadMore";
import { useChunked } from "../../components/useChunked";
import { formatMoment, formatNumber } from "../../utils/datetime";
import { tr } from "../../i18n";
import { MAINTENANCE_KIND_LABELS } from "../vehicleMaintenance/maintenanceKinds";
import { PhotoCompare } from "./PhotoCompare";
import { HiddenLabel } from "../../components/ColumnLabel";
import { QueryState } from "../../components/QueryState";
import { EmptyState } from "../../components/EmptyState";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";

const STATUSES = ["new", "checking", "repair", "closed", "rejected"];
const PAYERS = ["worker", "company", "insurance"];
const SEVERITY_COLOR = { minor: "default", partial: "warning", broken: "error" };
const moment = formatMoment;
const days = (from) => Math.floor((Date.now() - new Date(from).getTime()) / 86_400_000);

// Усі фото сесії; дотик відкриває фото цілком.
const Photos = ({ sessionId, label }) => {
  const [count, setCount] = useState(1);
  const [opened, setOpened] = useState(null);
  if (!sessionId) return null;
  const path = `photos-for-detection/session/${sessionId}/files`;
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {Array.from({ length: count }, (_, index) => (
          <PhotoButton
            key={index}
            width={128}
            label={`${label}: ${tr("damage.open_photo", { index: index + 1 })}`}
            onClick={() => setOpened(index)}
          >
            <AuthImage
              path={path}
              mode="json"
              index={index}
              height={96}
              alt=""
              onLoaded={index === 0 ? setCount : undefined}
            />
          </PhotoButton>
        ))}
      </Box>
      {opened !== null && (
        <Dialog
          open
          onClose={() => setOpened(null)}
          maxWidth="md"
          fullWidth
          slotProps={{ paper: { "aria-label": label } }}
        >
          <DialogContent sx={{ p: 1 }}>
            <AuthImage path={path} mode="json" index={opened} height="70vh" fit="contain" alt={label} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpened(null)}>{tr("damage.close")}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

// Рішення по репорту: борг виникає лише тут, коли адміністратор вибрав платника й сам вписав суму.
const DecideDialog = ({ id, names, maintenance, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const details = useQuery({
    queryKey: ["damage", id],
    queryFn: () => dataProvider.getResource(`damage-reports/${id}`),
  });
  const [status, setStatus] = useState("");
  const [payer, setPayer] = useState("");
  const [amount, setAmount] = useState("");
  const [repairCost, setRepairCost] = useState("");
  const [note, setNote] = useState("");
  const [maintenanceId, setMaintenanceId] = useState("");
  const [busy, setBusy] = useState(false);

  const data = details.data;
  if (!data?.report)
    return (
      <Dialog open onClose={() => onClose(false)} maxWidth="md" fullWidth>
        <DialogTitle>{tr("damage.title")}</DialogTitle>
        <DialogContent>
          <QueryState query={details} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => onClose(false)}>{tr("damage.close")}</Button>
        </DialogActions>
      </Dialog>
    );
  const report = data.report;
  const decided = Boolean(report.decidedAt);
  const item = names(report);

  const save = async () => {
    setBusy(true);
    const result = await dataProvider.sendJson("PATCH", `damage-reports/${id}/decide`, {
      status: status || report.status,
      payer: payer || null,
      amount: amount === "" ? null : Number(amount),
      repairCost: repairCost === "" ? null : Number(repairCost),
      note: note.trim() || null,
      maintenanceId: maintenanceId || null,
    });
    setBusy(false);
    if (!result.ok) return notify(result.message, { type: "error" });
    notify(tr("damage.saved"), { type: "success" });
    onClose(true);
  };

  return (
    <Dialog open onClose={() => onClose(false)} maxWidth="md" fullWidth>
      <DialogTitle>{item}</DialogTitle>
      <DialogContent sx={{ display: "grid", gap: 1.5 }}>
        <Typography sx={{ whiteSpace: "pre-wrap" }}>{report.description}</Typography>
        <Typography variant="body2" color="text.secondary">
          {[
            tr(`damage.severity.${report.severity}`),
            tr(`damage.type.${report.type}`),
            report.place,
            report.usage,
            moment(report.occurredAt),
          ]
            .filter(Boolean)
            .join(" · ")}
        </Typography>
        <Typography variant="body2">
          {tr("damage.responsible", { name: data.responsibleName ?? "—" })} ·{" "}
          {tr("damage.reporter", { name: data.reporterName ?? "—" })}
        </Typography>
        {data.itemCreatedAt && (
          <Typography variant="body2" color="text.secondary">
            {tr("damage.age", { days: days(data.itemCreatedAt), hours: Math.round(data.heldHours) })}
          </Typography>
        )}
        <Photos sessionId={report.photoSessionId} label={tr("damage.report_photos")} />

        <PhotoCompare details={data} />

        <Typography variant="subtitle2">{tr("damage.chain")}</Typography>
        {data.chain.map((link) => (
          <Box key={link.assignmentId} sx={{ borderLeft: 3, borderColor: "divider", pl: 1 }}>
            <Typography variant="body2">
              {link.userName ?? "—"}: {moment(link.takenAt)} — {moment(link.returnedAt)}
              {data.acknowledgedBy.includes(link.userId) ? ` · ${tr("damage.knew")}` : ""}
            </Typography>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Photos sessionId={link.takePhotoSessionId} label={tr("damage.at_take")} />
              <Photos sessionId={link.returnPhotoSessionId} label={tr("damage.at_return")} />
            </Box>
          </Box>
        ))}

        <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          <TextField
            select
            size="small"
            label={tr("damage.status")}
            value={status || report.status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {tr(`damage.status.${s}`)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={tr("damage.payer")}
            value={payer || report.payer || ""}
            helperText={
              status === "closed" && !payer && !report.payer && !decided ? tr("damage.payer_default") : ""
            }
            disabled={decided}
            onChange={(e) => setPayer(e.target.value)}
          >
            {PAYERS.map((p) => (
              <MenuItem key={p} value={p}>
                {tr(`damage.payer.${p}`)}
              </MenuItem>
            ))}
          </TextField>
          {payer === "worker" && !decided && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {/* Сума порожня й обов'язкова: ціна — лише підказка. */}
              <TextField
                size="small"
                type="number"
                required
                fullWidth
                label={tr("damage.amount")}
                value={amount}
                helperText={
                  data.itemPrice != null
                    ? tr("damage.price_hint", { price: formatNumber(data.itemPrice) })
                    : ""
                }
                onChange={(e) => setAmount(e.target.value)}
              />
              {data.itemPrice != null && (
                <Button onClick={() => setAmount(String(data.itemPrice))}>{tr("damage.full_price")}</Button>
              )}
            </Box>
          )}
          <TextField
            size="small"
            type="number"
            label={tr("damage.repair_cost")}
            value={repairCost === "" ? (report.repairCost ?? "") : repairCost}
            onChange={(e) => setRepairCost(e.target.value)}
          />
          {report.vehicleId && (
            <TextField
              select
              size="small"
              label={tr("damage.maintenance")}
              value={maintenanceId || report.maintenanceId || ""}
              onChange={(e) => setMaintenanceId(e.target.value)}
            >
              <MenuItem value="">—</MenuItem>
              {maintenance
                .filter((m) => m.vehicleId === report.vehicleId)
                .map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {moment(m.performedAt)} ·{" "}
                    {[MAINTENANCE_KIND_LABELS[m.kind] ?? m.kind, m.note].filter(Boolean).join(", ")}
                  </MenuItem>
                ))}
            </TextField>
          )}
        </Box>
        {report.decisionNote && (
          <Typography variant="body2" color="text.secondary">
            {tr("damage.note")}: {report.decisionNote}
          </Typography>
        )}
        <TextField
          size="small"
          label={tr("damage.note")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        {decided && report.amount != null && (
          <Alert severity="info">{tr("damage.debt", { amount: formatNumber(report.amount) })}</Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose(false)}>{tr("damage.close")}</Button>
        <Button
          variant="contained"
          onClick={save}
          disabled={busy || (payer === "worker" && !decided && !(Number(amount) > 0))}
        >
          {tr("common.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const DamageReportsPage = () => {
  const dataProvider = useDataProvider();
  const list = (path) => async () => {
    const data = await dataProvider.getResource(path);
    return Array.isArray(data) ? data : [];
  };
  const [opened, setOpened] = useState(null);
  const vehicles = useQuery({ queryKey: ["vehicles-all"], queryFn: list("vehicles") });
  const maintenance = useQuery({
    queryKey: ["maintenance-all"],
    queryFn: list("vehicle-maintenance"),
    enabled: Boolean(opened),
  });
  const [status, setStatus] = useState("");
  const [kind, setKind] = useState("");
  const narrow = useNarrowScreen();
  // Фільтри застосовує сервер до всього списку, а приходить порція.
  const reports = useChunked("damage", "damage-reports", {
    status,
    [kind === "tool" ? "hasTool" : "hasVehicle"]: kind ? "true" : "",
    _sort: "occurredAt",
    _order: "DESC",
  });

  // Назви лише тих інструментів, що є в показаних репортах.
  const toolIds = [...new Set(reports.rows.map((r) => r.toolId).filter(Boolean))];
  const { data: tools } = useGetMany("tools", { ids: toolIds }, { enabled: toolIds.length > 0 });

  const names = (r) =>
    r.toolId
      ? (tools?.find((t) => t.id === r.toolId)?.serialNumber ?? tr("damage.tool"))
      : (vehicles.data?.find((v) => v.id === r.vehicleId)?.plateNumber ?? tr("damage.vehicle"));
  const rows = reports.rows;

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("damage.title")} />
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          select
          size="small"
          sx={{ minWidth: 180 }}
          label={tr("damage.status")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <MenuItem value="">{tr("damage.all")}</MenuItem>
          {STATUSES.map((s) => (
            <MenuItem key={s} value={s}>
              {tr(`damage.status.${s}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          sx={{ minWidth: 180 }}
          label={tr("damage.kind")}
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <MenuItem value="">{tr("damage.all")}</MenuItem>
          <MenuItem value="tool">{tr("damage.tool")}</MenuItem>
          <MenuItem value="vehicle">{tr("damage.vehicle")}</MenuItem>
        </TextField>
      </Box>
      {narrow
        ? rows.map((r) => (
            // Телефон: картки замість таблиці, ширшої за екран.
            <Card key={r.id}>
              <CardActionArea
                onClick={() => setOpened(r.id)}
                sx={{
                  p: 2,
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr)",
                  gap: 0.5,
                  justifyContent: "stretch",
                  textAlign: "start",
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                  <Typography sx={{ fontWeight: 700 }}>{names(r)}</Typography>
                  <Chip
                    size="small"
                    color={SEVERITY_COLOR[r.severity]}
                    label={tr(`damage.severity.${r.severity}`)}
                  />
                </Box>
                <Typography variant="body2">{r.description}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {moment(r.occurredAt)} · {tr(`damage.status.${r.status}`)}
                </Typography>
              </CardActionArea>
            </Card>
          ))
        : rows.length > 0 && (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{tr("damage.date")}</TableCell>
                    <TableCell>{tr("damage.item")}</TableCell>
                    <TableCell>{tr("damage.severity")}</TableCell>
                    <TableCell>{tr("damage.description")}</TableCell>
                    <TableCell>{tr("damage.status")}</TableCell>
                    <TableCell>
                      <HiddenLabel id="actions" />
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{moment(r.occurredAt)}</TableCell>
                      <TableCell>{names(r)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={SEVERITY_COLOR[r.severity]}
                          label={tr(`damage.severity.${r.severity}`)}
                        />
                      </TableCell>
                      <TableCell>{r.description}</TableCell>
                      <TableCell>{tr(`damage.status.${r.status}`)}</TableCell>
                      <TableCell>
                        <Button size="small" onClick={() => setOpened(r.id)}>
                          {tr("damage.open")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
      <QueryState query={{ ...reports, isPending: reports.loading && reports.total == null }} />
      {reports.total === 0 && (
        <EmptyState icon={ReportProblemRoundedIcon} title={tr("damage.none")} hint={tr("empty.damage")} />
      )}
      {reports.total > 0 && <LoadMore {...reports} />}
      {opened && (
        <DecideDialog
          id={opened}
          names={names}
          maintenance={maintenance.data ?? []}
          onClose={(changed) => {
            setOpened(null);
            if (changed) reports.refetch();
          }}
        />
      )}
    </Box>
  );
};
