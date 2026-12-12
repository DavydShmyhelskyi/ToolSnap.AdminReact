import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useListContext } from "react-admin";
import L from "leaflet";
import { Box, Typography } from "@mui/material";
import "leaflet/dist/leaflet.css";
import { tr } from "../../i18n";

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Component to auto-fit bounds based on markers
const FitBounds = ({ locations }) => {
  const map = useMap();

  React.useEffect(() => {
    if (locations && locations.length > 0) {
      const bounds = L.latLngBounds(
        locations.map(loc => [loc.latitude, loc.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [locations, map]);

  return null;
};

// Плавний переліт до обраної точки — використовується екраном історії:
// клік по запису історії підсвічує подію на карті.
const FlyToSelected = ({ locations, selectedId }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!selectedId) return;

    const target = (locations ?? []).find((loc) => loc.id === selectedId);
    if (target) {
      map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 14), {
        duration: 0.6,
      });
    }
  }, [locations, selectedId, map]);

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
    (loc) => typeof loc?.latitude === "number" && typeof loc?.longitude === "number"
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

  return (
    <Box
      sx={{
        mb,
        // height і на обгортці: інакше height="100%" у MapContainer
        // рахувався б від auto-висоти й давав нуль.
        height,
        borderRadius: 1,
        overflow: "hidden",
        boxShadow: 1,
        "& .leaflet-container": { height: "100%", width: "100%" },
      }}
    >
      <MapContainer center={defaultCenter} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds locations={points} />
        <FlyToSelected locations={points} selectedId={selectedId} />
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
  const { data } = useListContext();
  return <LocationMapView locations={data} />;
};
