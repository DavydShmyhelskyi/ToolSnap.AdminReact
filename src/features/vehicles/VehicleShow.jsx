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
import {
  VehicleStatusChipField,
  VehicleAvailabilityField,
  VehicleDriverField,
  VehicleCouplingField,
} from "../../components/VehicleFields";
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
import { formatDays, useVehicleAnalytics } from "../../hooks/useAssetAnalytics";
import { USAGE_UNIT_LABELS } from "../vehicleCategories/usageUnits";
import { MAINTENANCE_KIND_LABELS } from "../vehicleMaintenance/maintenanceKinds";
import { hasAccess } from "../../utils/roles";
import { dateLocale, tr } from "../../i18n";

const BIG_PAGE = { pagination: { page: 1, perPage: 5000 } };

const VehicleShowActions = () => {
  const { permissions } = usePermissions();
  return (
    <TopToolbar>
      {hasAccess(permissions, "catalog") && <EditButton label={tr("VehicleShow.redahuvaty")} />}
    </TopToolbar>
  );
};

/**
 * Історія техніки: закріплення й повернення (з локаціями), передачі,
 * зчіпки, ТО та заправки. ТО й заправки локації не фіксують — на карті
 * для них буде порожній стан.
 */
const useVehicleHistory = (vehicleId) => {
  const translate = useTranslate();
  const { assignments, maintenance, fuelLogs } = useVehicleAnalytics(vehicleId);
  const { data: transfers } = useGetList("vehicle-transfers", BIG_PAGE, {
    enabled: Boolean(vehicleId),
  });
  const { data: couplings } = useGetList("vehicle-couplings", BIG_PAGE, {
    enabled: Boolean(vehicleId),
  });
  const { data: locations } = useGetList("locations", BIG_PAGE);
  const { data: users } = useGetList("users", BIG_PAGE);
  const { data: vehicles } = useGetList("vehicles", BIG_PAGE);

  const events = useMemo(() => {
    const locationById = new Map((locations ?? []).map((l) => [l.id, l]));
    const userById = new Map((users ?? []).map((u) => [u.id, u]));
    const vehicleById = new Map((vehicles ?? []).map((v) => [v.id, v]));
    const rows = [];

    (assignments ?? []).forEach((assignment) => {
      const driver = userById.get(assignment.userId)?.fullName;

      rows.push({
        key: `taken-${assignment.id}`,
        kind: "issue",
        label: translate("toolsnap.trace.events.assigned"),
        at: assignment.takenAt,
        location: locationById.get(assignment.takenLocationId) ?? null,
        meta: driver ? `${translate("toolsnap.cards.driver")}: ${driver}` : null,
      });

      if (assignment.returnedAt) {
        rows.push({
          key: `returned-${assignment.id}`,
          kind: "return",
          label: translate("toolsnap.trace.events.released"),
          at: assignment.returnedAt,
          location: locationById.get(assignment.returnedLocationId) ?? null,
          meta: driver ? `${translate("toolsnap.cards.driver")}: ${driver}` : null,
        });
      }
    });

    (transfers ?? [])
      // В історії лише прийняті: решта пропозицій техніку нікому не передала.
      .filter((transfer) => transfer.vehicleId === vehicleId && transfer.status === "Accepted")
      .forEach((transfer) => {
        const from = userById.get(transfer.fromUserId)?.fullName ?? "—";
        const to = userById.get(transfer.toUserId)?.fullName ?? "—";

        rows.push({
          key: `transfer-${transfer.id}`,
          kind: "transfer",
          label: translate("toolsnap.trace.events.transfer"),
          at: transfer.initiatedAt,
          location: null,
          meta: `${from} → ${to}`,
        });
      });

    (couplings ?? [])
      .filter((c) => c.tractorVehicleId === vehicleId || c.trailerVehicleId === vehicleId)
      .forEach((coupling) => {
        const isTractor = coupling.tractorVehicleId === vehicleId;
        const partner = vehicleById.get(isTractor ? coupling.trailerVehicleId : coupling.tractorVehicleId);

        rows.push({
          key: `coupling-${coupling.id}`,
          kind: "coupling",
          label: translate("toolsnap.trace.events.coupled"),
          at: coupling.coupledAt,
          location: null,
          meta: partner?.plateNumber ?? null,
        });

        if (coupling.uncoupledAt) {
          rows.push({
            key: `uncoupling-${coupling.id}`,
            kind: "coupling",
            label: translate("toolsnap.trace.events.uncoupled"),
            at: coupling.uncoupledAt,
            location: null,
            meta: partner?.plateNumber ?? null,
          });
        }
      });

    (maintenance ?? []).forEach((row) => {
      rows.push({
        key: `maintenance-${row.id}`,
        kind: "maintenance",
        label: MAINTENANCE_KIND_LABELS[row.kind] ?? translate("toolsnap.trace.events.maintenance"),
        at: row.performedAt,
        location: null,
        meta: [
          row.usageAtEvent != null ? `${row.usageAtEvent.toLocaleString(dateLocale())}` : null,
          row.cost ? `${Math.round(row.cost).toLocaleString(dateLocale())} ₴` : null,
          row.note,
        ]
          .filter(Boolean)
          .join(" · "),
      });
    });

    (fuelLogs ?? []).forEach((row) => {
      rows.push({
        key: `fuel-${row.id}`,
        kind: "fuel",
        label: translate("toolsnap.trace.events.fuel"),
        at: row.fueledAt,
        location: null,
        // Чек заправки — теж фото події, показуємо його в панелі праворуч.
        receiptFileId: row.receiptFileId ?? null,
        sourceId: row.id,
        meta: [
          row.liters ? tr("VehicleShow.l", { v1: Number(row.liters).toLocaleString(dateLocale()) }) : null,
          row.amount ? `${Math.round(row.amount).toLocaleString(dateLocale())} ₴` : null,
          row.usageAtEvent != null ? row.usageAtEvent.toLocaleString(dateLocale()) : null,
        ]
          .filter(Boolean)
          .join(" · "),
      });
    });

    return rows
      .filter((row) => row.at)
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .map((row) => ({ ...row, hasPoint: Boolean(row.location) }));
  }, [
    assignments,
    transfers,
    couplings,
    maintenance,
    fuelLogs,
    locations,
    users,
    vehicles,
    vehicleId,
    translate,
  ]);

  return events;
};

const VehicleTrace = () => {
  const record = useRecordContext();
  const translate = useTranslate();
  const analytics = useVehicleAnalytics(record?.id);
  const events = useVehicleHistory(record?.id);
  const [selectedKey, setSelectedKey] = useState(null);

  const { data: models } = useGetList("vehicle-models", BIG_PAGE);
  const { data: categories } = useGetList("vehicle-categories", BIG_PAGE);
  const { data: photos } = useGetList("vehicle-photos", BIG_PAGE);

  if (!record) return null;

  const selected = events.find((event) => event.key === selectedKey) ?? null;
  const currentLocation = events.find((event) => event.location)?.location ?? null;
  const shownLocation = selected ? selected.location : currentLocation;

  const model = (models ?? []).find((m) => m.id === record.vehicleModelId);
  const category = (categories ?? []).find((c) => c.id === record.vehicleCategoryId);
  const photo = (photos ?? []).find((p) => p.vehicleId === record.id);
  const usageUnit = category ? USAGE_UNIT_LABELS[category.usageUnit] : null;

  // Для заправки показуємо чек, для решти подій — фото одиниці техніки.
  const photoPath = selected?.receiptFileId
    ? `fuel-logs/${selected.sourceId}/receipt`
    : photo
      ? `vehicle-photos/${photo.id}/file`
      : null;

  // Фото події живе у шапці, тому збираємо його до неї.
  // Назва photoPanel, бо photos вже зайняте списком фото техніки.
  const photoPanel = (
    <TracePhotoPanel
      embedded
      title={
        selected?.receiptFileId
          ? translate("toolsnap.trace.receipt")
          : translate("toolsnap.trace.vehiclePhoto")
      }
      path={photoPath}
      mode="blob"
      caption={
        selected
          ? translate("toolsnap.trace.photoOfEvent", { event: selected.label })
          : translate("toolsnap.trace.pickEvent")
      }
      emptyText={translate("toolsnap.cards.noPhoto")}
    />
  );

  const header = (
    <Card>
      <CardContent
        sx={{
          display: "grid",
          gap: 2,
          // Третій стовпець — фото події (див. ToolShow): заповнює порожню
          // зону праворуч від характеристик.
          gridTemplateColumns: { xs: "1fr", sm: "180px 1fr", lg: "180px minmax(0, 1fr) 300px" },
          alignItems: "start",
        }}
      >
        <AuthImage
          path={photo ? `vehicle-photos/${photo.id}/file` : null}
          alt={record.plateNumber ?? ""}
          height={130}
          emptyLabel={translate("toolsnap.cards.noPhoto")}
        />

        <Box sx={{ display: "grid", gap: 1 }}>
          <Typography component="h2" variant="h5" sx={{ fontWeight: 800, letterSpacing: 0.6 }}>
            {record.plateNumber || translate("toolsnap.cards.noPlate")}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {[model?.title, category?.title, record.vin, record.yearMade].filter(Boolean).join(" · ") || "—"}
          </Typography>

          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
            <VehicleStatusChipField source="vehicleStatusId" />
            <VehicleAvailabilityField />
            <VehicleCouplingField />
          </Box>

          <Divider sx={{ my: 0.5 }} />

          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <TraceMetric
              label={`${translate("toolsnap.metrics.usage")}${usageUnit ? `, ${usageUnit}` : ""}`}
              value={analytics.usage != null ? analytics.usage.toLocaleString(dateLocale()) : "—"}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.assignments")}
              value={analytics.assignmentCount}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.inWork")}
              value={formatDays(analytics.workedDays)}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.idle")}
              value={analytics.activeAssignment ? "—" : formatDays(analytics.idleDays)}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.maintenance")}
              value={analytics.maintenanceCount}
            />
            <TraceMetric
              label={translate("toolsnap.metrics.fuel")}
              value={
                analytics.fuelLiters
                  ? tr("VehicleShow.l", { v1: Math.round(analytics.fuelLiters).toLocaleString(dateLocale()) })
                  : "—"
              }
            />
            <TraceMetric
              label={translate("toolsnap.metrics.state")}
              value={
                analytics.isOverdue
                  ? translate("toolsnap.metrics.overdue")
                  : analytics.activeAssignment
                    ? translate("toolsnap.metrics.assigned")
                    : translate("toolsnap.metrics.free")
              }
              color={analytics.isOverdue ? "error.main" : "success.main"}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Typography variant="caption" color="text.secondary">
              {translate("toolsnap.cards.driver")}:
            </Typography>
            <VehicleDriverField />
          </Box>
        </Box>

        {photoPanel}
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
      history={<HistoryTimeline events={events} selectedKey={selectedKey} onSelect={setSelectedKey} />}
    />
  );
};

export const VehicleShow = () => (
  <Show actions={<VehicleShowActions />} title={tr("VehicleShow.tekhnika")} component={Box} emptyWhileLoading>
    <VehicleTrace />
  </Show>
);
