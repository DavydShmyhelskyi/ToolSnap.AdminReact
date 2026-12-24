import { useState } from "react";
import { useGetList, useGetOne } from "react-admin";
import { Alert, Box, TextField, Typography, Card, CardActionArea, CardContent } from "@mui/material";
import { AuthImage } from "./AuthImage";
import { dictName, tr } from "../i18n";
import { prettyTitle } from "../utils/names";

/**
 * Пошук авто за частиною номера: вписуєш кілька цифр — сервер шукає
 * ILIKE '%запит%' і повертає картки з фото. Вибір робиться тицянням по фото.
 */
const VehicleCard = ({ vehicle, onSelect }) => {
  const { data: category } = useGetOne(
    "vehicle-categories",
    { id: vehicle.vehicleCategoryId },
    { enabled: Boolean(vehicle.vehicleCategoryId) },
  );

  return (
    <Card variant="outlined">
      <CardActionArea onClick={() => onSelect?.(vehicle)}>
        <Box sx={{ p: 1, pb: 0 }}>
          <AuthImage
            path={vehicle.photoId ? `vehicle-photos/${vehicle.photoId}/file?thumb=true` : null}
            alt={vehicle.plateNumber ?? ""}
            height={110}
          />
        </Box>
        <CardContent sx={{ py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
            {vehicle.plateNumber ?? tr("VehiclePlateSearch.bez_nomera")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {category ? prettyTitle(dictName(category.id, category.title)) : "—"}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export const VehiclePlateSearch = ({ onSelect, label = tr("VehiclePlateSearch.nomer_avto") }) => {
  const [query, setQuery] = useState("");

  // Пошук вмикається з двох символів, щоб не тягнути весь парк.
  const enabled = query.trim().length >= 2;

  const { data, isLoading, error } = useGetList(
    "vehicles/search",
    { pagination: { page: 1, perPage: 20 }, filter: { plate: query.trim() } },
    { enabled },
  );

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <TextField
        label={label}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={tr("VehiclePlateSearch.napr_1234_abo_aa12")}
        helperText={tr("VehiclePlateSearch.dosyt_kilkokh_tsyfr_shukaiemo")}
        size="small"
        fullWidth
      />

      {enabled && error && <Alert severity="error">{error.message}</Alert>}
      {enabled && !isLoading && !error && (data ?? []).length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {tr("VehiclePlateSearch.nichoho_ne_znaideno")}
        </Typography>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", md: "repeat(4, 1fr)" },
        }}
      >
        {(data ?? []).map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} onSelect={onSelect} />
        ))}
      </Box>
    </Box>
  );
};
