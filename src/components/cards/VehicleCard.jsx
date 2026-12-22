import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import { useGetList, useRecordContext, useTranslate, useCreatePath } from "react-admin";
import { Link } from "react-router-dom";
import { AuthImage } from "../AuthImage";
import {
  VehicleStatusChipField,
  VehicleAvailabilityField,
  VehicleDriverField,
  VehicleCouplingField,
} from "../VehicleFields";
import { CardMetric, CardMetrics } from "./CardGrid";
import { formatDays, useVehicleAnalytics } from "../../hooks/useAssetAnalytics";
import { USAGE_UNIT_LABELS } from "../../features/vehicleCategories/usageUnits";
import { dateLocale, tr } from "../../i18n";

const BIG_PAGE = { pagination: { page: 1, perPage: 1000 } };

const useDictionaries = () => {
  const { data: models } = useGetList("vehicle-models", BIG_PAGE);
  const { data: categories } = useGetList("vehicle-categories", BIG_PAGE);
  // Фото техніки лежать окремим ресурсом: беремо перше фото одиниці.
  const { data: photos } = useGetList("vehicle-photos", BIG_PAGE);
  return { models: models ?? [], categories: categories ?? [], photos: photos ?? [] };
};

/**
 * Картка техніки: фото (як у картках пошуку за номером) + поля рядка таблиці
 * (модель, категорія, статус, закріплення, водій, вартість) + напрацювання
 * з заправок і ТО. Клік відкриває екран історії (Show).
 */
export const VehicleCard = () => {
  const record = useRecordContext();
  const translate = useTranslate();
  const createPath = useCreatePath();
  const { models, categories, photos } = useDictionaries();
  const analytics = useVehicleAnalytics(record?.id);

  if (!record) return null;

  const model = models.find((m) => m.id === record.vehicleModelId);
  const category = categories.find((c) => c.id === record.vehicleCategoryId);
  const photo = photos.find((p) => p.vehicleId === record.id);
  const usageUnit = category ? USAGE_UNIT_LABELS[category.usageUnit] : null;

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 8,
          borderColor: "primary.main",
        },
      }}
    >
      <CardActionArea
        component={Link}
        to={createPath({ resource: "vehicles", id: record.id, type: "show" })}
        sx={{ height: "100%", alignItems: "stretch" }}
      >
        <Box sx={{ p: 1, pb: 0 }}>
          <AuthImage
            path={photo ? `vehicle-photos/${photo.id}/file` : null}
            alt={record.plateNumber ?? ""}
            height={132}
            emptyLabel={translate("toolsnap.cards.noPhoto")}
          />
        </Box>

        <CardContent sx={{ py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: 0.6 }} noWrap>
            {record.plateNumber || translate("toolsnap.cards.noPlate")}
          </Typography>

          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
            {[model?.title, category?.title].filter(Boolean).join(" · ") || "—"}
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
            <VehicleStatusChipField source="vehicleStatusId" />
            <VehicleAvailabilityField />
            <VehicleCouplingField />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {translate("toolsnap.cards.driver")}:
            </Typography>
            <VehicleDriverField />
          </Box>

          <CardMetrics>
            <CardMetric
              label={translate("toolsnap.metrics.usage")}
              value={analytics.usage != null ? analytics.usage.toLocaleString(dateLocale()) : "—"}
            />
            <CardMetric
              label={translate("toolsnap.metrics.inWork")}
              value={formatDays(analytics.workedDays)}
            />
            <CardMetric
              label={
                analytics.activeAssignment
                  ? translate("toolsnap.metrics.state")
                  : translate("toolsnap.metrics.idle")
              }
              value={
                analytics.isOverdue
                  ? translate("toolsnap.metrics.overdue")
                  : analytics.activeAssignment
                    ? translate("toolsnap.metrics.assigned")
                    : formatDays(analytics.idleDays)
              }
              color={analytics.isOverdue ? "error.main" : "text.primary"}
            />
          </CardMetrics>

          <CardMetrics columns={2}>
            <CardMetric
              label={translate("toolsnap.metrics.maintenance")}
              value={analytics.maintenanceCount}
            />
            <CardMetric
              label={translate("toolsnap.metrics.fuel")}
              value={
                analytics.fuelLiters
                  ? tr("VehicleCard.l", { v1: Math.round(analytics.fuelLiters).toLocaleString(dateLocale()) })
                  : "—"
              }
            />
          </CardMetrics>

          <Typography variant="body2" sx={{ mt: 1, fontWeight: 700, color: "secondary.main" }}>
            {record.price != null
              ? `${Math.round(record.price).toLocaleString(dateLocale())} ₴`
              : "—"}
          </Typography>

          {usageUnit && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {translate("toolsnap.metrics.usageUnit")}: {usageUnit}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
};
