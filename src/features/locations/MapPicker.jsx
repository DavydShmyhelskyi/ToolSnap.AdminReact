import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import {
  Box,
  Typography,
  CircularProgress,
  TextField,
  Button,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const MapClickHandler = ({ onCoordinateSelect }) => {
  useMapEvents({
    click(e) {
      onCoordinateSelect({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    },
  });
  return null;
};

const MapZoomHandler = ({ latitude, longitude, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (latitude && longitude) {
      // Без анімації: під час анімації масштабу Leaflet мовчки відкидає
      // наступний setView, і карта лишалась на старому місці.
      map.setView([latitude, longitude], zoom, { animate: false });
    }
  }, [latitude, longitude, zoom, map]);
  
  return null;
};

// Функція для отримання адреси за координатами (Nominatim OpenStreetMap)
const reverseGeocode = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      {
        headers: {
          "Accept-Language": "uk,en-US;q=0.9,en;q=0.8",
        },
      }
    );
    if (!response.ok) throw new Error("Geocoding failed");
    const data = await response.json();
    return data.address || null;
  } catch (error) {
    console.error("Error reverse geocoding:", error);
    return null;
  }
};

// Пошук місць за адресою (Nominatim OpenStreetMap). Правила сервісу не
// дозволяють шукати на кожну літеру, тому запит іде лише після Enter або кнопки.
// Місця поблизу [latitude, longitude] показуються першими.
const searchAddress = async (query, [latitude, longitude]) => {
  const params = new URLSearchParams({
    format: "json",
    q: query,
    addressdetails: "1",
    limit: "5",
    viewbox: [longitude - 0.5, latitude + 0.5, longitude + 0.5, latitude - 0.5].join(","),
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { "Accept-Language": "uk,en-US;q=0.9,en;q=0.8" },
  });
  if (!response.ok) throw new Error("Geocoding failed");
  return response.json();
};

// Адреса точки: вулиця й номер будинку; для місця без вулиці — його назва.
const formatAddress = (address, fallback = "") =>
  [address?.road || address?.street, address?.house_number].filter(Boolean).join(", ") ||
  fallback;

// Типова висота = решта вікна після шапки, панелі дій, рядка полів і кнопок:
// сторінка локації вміщається без прокрутки, а карта лишається великою.
const DEFAULT_HEIGHT = "clamp(220px, calc(100vh - 400px), 620px)";

export const MapPicker = ({
  latitude,
  longitude,
  onCoordinateSelect,
  onAddressUpdate,
  height = DEFAULT_HEIGHT,
}) => {
  const [markerPosition, setMarkerPosition] = useState(
    latitude && longitude ? [latitude, longitude] : [50.4501, 30.5234] // Київ по замовчуванню
  );
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [zoom, setZoom] = useState(15);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const handleSearch = async () => {
    if (!query.trim() || isSearching) return;
    setIsSearching(true);
    setSearchError("");
    setResults(null);
    try {
      setResults(await searchAddress(query.trim(), markerPosition));
    } catch (error) {
      console.error("Error searching address:", error);
      setSearchError("Не вдалося виконати пошук. Перевірте інтернет і спробуйте ще раз.");
    }
    setIsSearching(false);
  };

  const handleResultSelect = (result) => {
    const coords = { latitude: Number(result.lat), longitude: Number(result.lon) };
    setMarkerPosition([coords.latitude, coords.longitude]);
    setZoom(17);
    setResults(null);
    onCoordinateSelect(coords);
    onAddressUpdate?.(formatAddress(result.address, result.display_name.split(",")[0]));
  };

  const handleMapClick = async (coords) => {
    setMarkerPosition([coords.latitude, coords.longitude]);
    onCoordinateSelect(coords);
    
    // Отримуємо адресу за координатами
    if (onAddressUpdate) {
      setIsLoadingAddress(true);
      const addressData = await reverseGeocode(coords.latitude, coords.longitude);
      if (addressData) {
        onAddressUpdate(formatAddress(addressData));
      }
      setIsLoadingAddress(false);
    }
  };

  return (
    // width: 100% обов'язковий: SimpleForm не розтягує довільних дітей, і
    // без нього карта стискалась до ширини підпису над нею.
    <Box sx={{ mb: 2, width: "100%" }}>
      <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
        <TextField
          size="small"
          fullWidth
          label="Пошук за адресою"
          placeholder="Наприклад: Хрещатик 22, Київ"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Інакше Enter надішле всю форму локації.
            if (e.key === "Enter") {
              e.preventDefault();
              handleSearch();
            }
          }}
        />
        <Button type="button" variant="outlined" onClick={handleSearch} disabled={isSearching}>
          {isSearching ? <CircularProgress size={20} /> : "Знайти"}
        </Button>
      </Box>
      {searchError && (
        <Typography variant="body2" color="error" sx={{ mb: 1 }}>
          {searchError}
        </Typography>
      )}
      {results?.length === 0 && (
        <Typography variant="body2" sx={{ mb: 1 }}>
          Нічого не знайдено. Уточніть місто або вулицю.
        </Typography>
      )}
      {results?.length > 0 && (
        <List dense sx={{ mb: 1, border: "1px solid #ccc", borderRadius: 1 }}>
          {results.map((result) => (
            <ListItemButton key={result.place_id} onClick={() => handleResultSelect(result)}>
              <ListItemText primary={result.display_name} />
            </ListItemButton>
          ))}
        </List>
      )}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="caption">
          Клікніть на карту, щоб обрати координати
        </Typography>
        {isLoadingAddress && <CircularProgress size={20} />}
      </Box>
      <Box
        sx={{
          height,
          width: "100%",
          border: "1px solid #ccc",
          borderRadius: 1,
          overflow: "hidden",
          "& .leaflet-container": {
            height: "100%",
            width: "100%",
          },
        }}
      >
        <MapContainer
          center={markerPosition}
          zoom={15}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={markerPosition} />
          <MapClickHandler onCoordinateSelect={handleMapClick} />
          <MapZoomHandler latitude={latitude} longitude={longitude} zoom={zoom} />
        </MapContainer>
      </Box>
    </Box>
  );
};
