import { useMemo, useState } from "react";
import {
  Show,
  TopToolbar,
  EditButton,
  useGetList,
  useRecordContext,
  useTranslate,
  usePermissions,
} from "react-admin";
import { Box, Card, CardContent, Divider, Typography } from "@mui/material";
import { ToolStatusChipField } from "../../components/StatusChips";
import { ToolAvailabilityField, CurrentHolderField } from "../../components/ToolHoldingFields";
import { AuthImage } from "../../components/AuthImage";
import { LocationMapView } from "../locations/LocationMap";
import {
  HistoryTimeline,
  TraceLayout,
  TraceMetric,
  TracePhotoPanel,
  TRACE_PANEL_HEIGHT,
} from "../../components/trace/AssetTrace";
import { formatMoment } from "../../utils/datetime";
import { formatDays, useToolAnalytics } from "../../hooks/useAssetAnalytics";
import { hasAccess } from "../../utils/roles";
import { tr } from "../../i18n";
import { LastHolder } from "../damage/LastHolder";
import { NicknameButton } from "./NicknameButton";

const BIG_PAGE = { pagination: { page: 1, perPage: 1000 } };

const ToolShowActions = () => {
  const { permissions } = usePermissions();
  return <TopToolbar>{hasAccess(permissions, "catalog") && <EditButton label={tr("ToolShow.redahuvaty")} />}</TopToolbar>;
};

/**
 * Історія використання інструмента: кожна видача дає до двох подій
 * (видано / повернуто), передачі — по одній. Координати події беремо з
 * локації видачі чи повернення, фото — з детекції того моменту.
 */
const useToolHistory = (toolId) => {
  const translate = useTranslate();
  const { assignments } = useToolAnalytics(toolId);
  const { data: transfers } = useGetList("tool-transfers", BIG_PAGE, { enabled: Boolean(toolId) });
  const { data: locations } = useGetList("locations", BIG_PAGE);
  const { data: users } = useGetList("users", BIG_PAGE);
  const { data: detected } = useGetList("detected-tools", BIG_PAGE);

  const events = useMemo(() => {
    const locationById = new Map((locations ?? []).map((l) => [l.id, l]));
    const userById = new Map((users ?? []).map((u) => [u.id, u]));
    const detectedById = new Map((detected ?? []).map((d) => [d.id, d]));
    const rows = [];

    (assignments ?? []).forEach((assignment) => {
      const holder = userById.get(assignment.userId)?.fullName;

      rows.push({
        key: `taken-${assignment.id}`,
        kind: "issue",
        label: translate("toolsnap.trace.events.issued"),
        at: assignment.takenAt,
        location: locationById.get(assignment.takenLocationId) ?? null,
        // Детекція на момент видачі — саме її фото показуємо праворуч.
        photoSessionId: detectedById.get(assignment.takenDetectedToolId)?.photoSessionId ?? null,
        meta: holder ? `${translate("toolsnap.trace.who")}: ${holder}` : null,
      });

      if (assignment.returnedAt) {
        rows.push({
          key: `returned-${assignment.id}`,
          kind: "return",
          label: translate("toolsnap.trace.events.returned"),
          at: assignment.returnedAt,
          location: locationById.get(assignment.returnedLocationId) ?? null,
          photoSessionId:
            detectedById.get(assignment.returnedDetectedToolId)?.photoSessionId ?? null,
          meta: holder ? `${translate("toolsnap.trace.who")}: ${holder}` : null,
        });
      }
    });

    (transfers ?? [])
      .filter((transfer) => transfer.toolId === toolId)
      .forEach((transfer) => {
        const from = userById.get(transfer.fromUserId)?.fullName ?? "—";
        const to = userById.get(transfer.toUserId)?.fullName ?? "—";

        rows.push({
          key: `transfer-${transfer.id}`,
          kind: "transfer",
          label: translate("toolsnap.trace.events.transfer"),
          at: transfer.initiatedAt,
          // Передача не фіксує локацію — на карті це буде порожній стан.
          location: null,
          photoSessionId: null,
          meta: `${from} → ${to}`,
        });
      });

    return rows
      .filter((row) => row.at)
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .map((row) => ({ ...row, hasPoint: Boolean(row.location) }));
  }, [assignments, transfers, locations, users, detected, toolId, translate]);

  return events;
};

const ToolTrace = () => {
  const record = useRecordContext();
  const translate = useTranslate();
  const analytics = useToolAnalytics(record?.id);
  const events = useToolHistory(record?.id);
  const [selectedKey, setSelectedKey] = useState(null);

  const { data: models } = useGetList("models", BIG_PAGE);
  const { data: types } = useGetList("tool-types", BIG_PAGE);

  if (!record) return null;

  const selected = events.find((event) => event.key === selectedKey) ?? null;

  // Поточне місце = локація останньої події, де вона зафіксована.
  const currentLocation = events.find((event) => event.location)?.location ?? null;
  const shownLocation = selected ? selected.location : currentLocation;

  const model = (models ?? []).find((m) => m.id === record.modelId);
  const type = (types ?? []).find((t) => t.id === record.toolTypeId);

  // Фото події: показується у шапці, тому збираємо його до неї.
  const photos = (
    <TracePhotoPanel
      embedded
      path={
        selected?.photoSessionId
          ? `photos-for-detection/session/${selected.photoSessionId}/files`
          : null
      }
      caption={
        selected
          ? translate("toolsnap.trace.photoOfEvent", { event: selected.label })
          : translate("toolsnap.trace.pickEvent")
      }
      emptyText={
        selected
          ? translate("toolsnap.trace.noDetectionPhoto")
          : translate("toolsnap.trace.pickEvent")
      }
    />
  );

  const header = (
    <Card>
      <CardContent
        sx={{
          display: "grid",
          gap: 2,
          // Третій стовпець — фото події: раніше праворуч від характеристик
          // лишалась порожня зона, а панель висіла окремим блоком унизу.
          gridTemplateColumns: { xs: "1fr", sm: "180px 1fr", lg: "180px minmax(0, 1fr) 300px" },
          alignItems: "start",
        }}
      >
        <AuthImage
          path={`tool-photos/tool/${record.id}/files`}
          mode="json"
          alt={record.serialNumber ?? ""}
          height={130}
          emptyLabel={translate("toolsnap.cards.noPhoto")}
        />

        <Box sx={{ display: "grid", gap: 1 }}>
          {/* Є кличка — показуємо її; серійний номер завжди видно дрібним шрифтом. */}
          <Typography component="h2" variant="h5" sx={{ fontWeight: 800 }}>
            {record.nickname || record.serialNumber || translate("toolsnap.cards.noSerial")}
          </Typography>
          {record.nickname && record.serialNumber && (
            <Typography variant="caption" color="text.secondary">{record.serialNumber}</Typography>
          )}
          <NicknameButton record={record} />

          <Typography variant="body2" color="text.secondary">
            {[model?.title, type?.title].filter(Boolean).join(" · ") || "—"}
          </Typography>

          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
            <ToolStatusChipField source="toolStatusId" />
            <ToolAvailabilityField />
          </Box>

          {/* Вільний інструмент: хто брав останнім і коли. */}
          {!analytics.activeAssignment && analytics.assignments[0] && (
            <LastHolder assignment={analytics.assignments[0]} />
          )}

          <Divider sx={{ my: 0.5 }} />

          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <TraceMetric label={translate("toolsnap.metrics.issues")} value={analytics.issueCount} />
            <TraceMetric
              label={translate("toolsnap.metrics.inUse")}
              value={formatDays(analytics.workedDays)}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.idle")}
              value={analytics.activeAssignment ? "—" : formatDays(analytics.idleDays)}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.transfers")}
              value={analytics.transferCount}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.state")}
              value={
                analytics.isOverdue
                  ? translate("toolsnap.metrics.overdue")
                  : analytics.activeAssignment
                    ? translate("toolsnap.metrics.onHands")
                    : translate("toolsnap.metrics.inStock")
              }
              color={analytics.isOverdue ? "error.main" : "success.main"}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Typography variant="caption" color="text.secondary">
              {translate("toolsnap.cards.holder")}:
            </Typography>
            <CurrentHolderField />
          </Box>
        </Box>

        {photos}
      </CardContent>
    </Card>
  );

  const map = (
    // Картка карти тягнеться на висоту сусідньої історії, а сама мапа
    // заповнює залишок — раніше під нею лишалась порожня зона.
    <Card sx={{ height: TRACE_PANEL_HEIGHT, display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {selected
            ? `${translate("toolsnap.trace.eventPoint")}: ${selected.label}`
            : translate("toolsnap.trace.currentPoint")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {shownLocation
            ? `${shownLocation.name}${shownLocation.address ? ` · ${shownLocation.address}` : ""}${
                selected ? ` · ${formatMoment(selected.at)}` : ""
              }`
            : translate("toolsnap.trace.noPoint")}
        </Typography>

        <Box sx={{ mt: 1.5, flex: 1, minHeight: 0 }}>
          <LocationMapView
            locations={shownLocation ? [shownLocation] : []}
            selectedId={shownLocation?.id ?? null}
            height="100%"
            mb={0}
            emptyText={translate("toolsnap.trace.noPoint")}
          />
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <TraceLayout
      header={header}
      map={map}
      history={
        <HistoryTimeline events={events} selectedKey={selectedKey} onSelect={setSelectedKey} />
      }
    />
  );
};

// component={Box} — щоб Show не обертав екран у власну картку: зони
// (карта / історія / фото) вже мають свої.
export const ToolShow = () => (
  <Show actions={<ToolShowActions />} title={tr("ToolShow.instrument")} component={Box} emptyWhileLoading>
    <ToolTrace />
  </Show>
);
