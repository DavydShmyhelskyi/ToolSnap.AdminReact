import { useState } from "react";
import { useGetList, useGetOne } from "react-admin";
import { Box, TextField, Typography, Card, CardActionArea, CardContent } from "@mui/material";
import { AuthImage } from "./AuthImage";

/**
 * Пошук авто за частиною номера: вписуєш кілька цифр — сервер шукає
 * ILIKE '%запит%' і повертає картки з фото. Вибір робиться тицянням по фото.
 */
const VehicleCard = ({ vehicle, onSelect }) => {
  const { data: category } = useGetOne(
    "vehicle-categories",
    { id: vehicle.vehicleCategoryId },
    { enabled: Boolean(vehicle.vehicleCategoryId) }
  );

  return (
    <Card variant="outlined">
      <CardActionArea onClick={() => onSelect?.(vehicle)}>
        <Box sx={{ p: 1, pb: 0 }}>
          <AuthImage
            path={vehicle.photoId ? `vehicle-photos/${vehicle.photoId}/file` : null}
            alt={vehicle.plateNumber ?? ""}
            height={110}
          />
        </Box>
        <CardContent sx={{ py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
            {vehicle.plateNumber ?? "без номера"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {category?.title ?? "—"}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export const VehiclePlateSearch = ({ onSelect, label = "Номер авто" }) => {
  const [query, setQuery] = useState("");

  // Пошук вмикається з двох символів, щоб не тягнути весь парк.
  const enabled = query.trim().length >= 2;

  const { data, isLoading } = useGetList(
    "vehicles/search",
    { pagination: { page: 1, perPage: 20 }, filter: { plate: query.trim() } },
    { enabled }
  );

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <TextField
        label={label}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Напр.: 1234 або AA12"
        helperText="Досить кількох цифр — шукаємо будь-який збіг у номері чи VIN"
        size="small"
        fullWidth
      />

      {enabled && !isLoading && (data ?? []).length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Нічого не знайдено.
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
