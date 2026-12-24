import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useListContext } from "react-admin";
import L from "leaflet";
import { Box, Typography } from "@mui/material";
import "leaflet/dist/leaflet.css";
import "./leafletIcons";
import { tr } from "../../i18n";

// Точки одним рядком: картка перемальовується щохвилини з новим масивом тих самих точок,
// і карта не має щоразу скидати місце й масштаб, які вибрала людина.
const pointsKey = (points) => JSON.stringify(points.map((p) => [p.id, p.latitude, p.longitude]));

// Component to auto-fit bounds based on markers
const FitBounds = ({ points }) => {
  const map = useMap();

  React.useEffect(() => {
    const bounds = L.latLngBounds(JSON.parse(points).map(([, latitude, longitude]) => [latitude, longitude]));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [points, map]);

  return null;
};

// Плавний переліт до обраної точки — використовується екраном історії:
// клік по запису історії підсвічує подію на карті.
const FlyToSelected = ({ points, selectedId }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!selectedId) return;

    const target = JSON.parse(points).find(([id]) => id === selectedId);
    if (target) {
      map.flyTo(target.slice(1), Math.max(map.getZoom(), 14), {
        duration: 0.6,
      });
    }
  }, [points, selectedId, map]);

  return null;
};

/**
 * Сама карта: приймає готовий список точок. Використовується і списком
 * локацій, і екранами історії інструмента/техніки.
 */
export const LocationMapView = ({
  locations,
  height = 500,
  selectedId = null,
  emptyText = tr("LocationMap.na_karti_nemaie_lokatsii"),
  mb = 3,
}) => {
  const points = (locations ?? []).filter(
    (loc) => typeof loc?.latitude === "number" && typeof loc?.longitude === "number",
  );

  if (points.length === 0) {
    return (
      <Box
        sx={{
          p: 2,
          height,
          display: "grid",
          placeItems: "center",
          bgcolor: "action.hover",
          borderRadius: 1,
          mb,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {emptyText}
        </Typography>
      </Box>
    );
  }

  // Get default center from first location or use Kyiv
  const defaultCenter = [points[0].latitude, points[0].longitude];
  const key = pointsKey(points);

  return (
    <Box
      sx={{
        mb,
        // height і на обгортці: інакше height="100%" у MapContainer
        // рахувався б від auto-висоти й давав нуль.
        height,
        borderRadius: 1,
        overflow: "hidden",
        isolation: "isolate",
        boxShadow: 1,
        "& .leaflet-container": { height: "100%", width: "100%" },
      }}
    >
      <MapContainer center={defaultCenter} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={key} />
        <FlyToSelected points={key} selectedId={selectedId} />
        {points.map((location, index) => (
          <Marker
            key={location.id || index}
            position={[location.latitude, location.longitude]}
            opacity={selectedId && location.id !== selectedId ? 0.55 : 1}
          >
            <Popup>
              <div style={{ minWidth: "200px" }}>
                <strong>{location.name}</strong>
                <br />
                <small>{location.address}</small>
                <br />
                <small>
                  {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
};

// Варіант для екрана-списку локацій: точки беруться з контексту списку.
export const LocationMap = () => {
  const { data, error } = useListContext();
  // Список сам скаже про відмову: «на карті немає локацій» було б неправдою.
  if (error && !data) return null;
  return <LocationMapView locations={data} />;
};
