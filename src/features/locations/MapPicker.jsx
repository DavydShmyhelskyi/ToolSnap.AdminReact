import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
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
import { formatAddress, reverseGeocode, searchAddress } from "../../utils/geocoder";
import "leaflet/dist/leaflet.css";
import "./leafletIcons";
import { tr } from "../../i18n";

const MapClickHandler = ({ onCoordinateSelect }) => {
  useMapEvents({
    click(e) {
      onCoordinateSelect({ latitude: e.latlng.lat, longitude: e.latlng.lng }, e.target.getZoom());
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
  const lastPick = useRef(0); // номер останньої вибраної точки

  const handleSearch = async () => {
    if (!query.trim() || isSearching) return;
    setIsSearching(true);
    setSearchError("");
    setResults(null);
    try {
      setResults(await searchAddress(query.trim(), markerPosition));
    } catch (error) {
      console.error("Error searching address:", error);
      setSearchError(tr("MapPicker.ne_vdalosia_vykonaty_poshuk"));
    }
    setIsSearching(false);
  };

  const handleResultSelect = (result) => {
    const coords = { latitude: Number(result.lat), longitude: Number(result.lon) };
    lastPick.current += 1;
    setIsLoadingAddress(false);
    setMarkerPosition([coords.latitude, coords.longitude]);
    setZoom(17);
    setResults(null);
    onCoordinateSelect(coords);
    onAddressUpdate?.(formatAddress(result.address, result.display_name.split(",")[0]));
  };

  const handleMapClick = async (coords, currentZoom) => {
    const pick = ++lastPick.current;
    setMarkerPosition([coords.latitude, coords.longitude]);
    setZoom(currentZoom); // масштаб, який людина виставила сама, лишається
    onCoordinateSelect(coords);
    
    // Отримуємо адресу за координатами
    if (onAddressUpdate) {
      setIsLoadingAddress(true);
      const addressData = await reverseGeocode(coords.latitude, coords.longitude);
      // Поки чекали, вибрали іншу точку: ця адреса вже не від неї.
      if (pick !== lastPick.current) return;
      // Точка без вулиці (поле, двір, будмайданчик) не стирає адресу, яку ввели руками.
      const address = formatAddress(addressData);
      if (address) onAddressUpdate(address);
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
          label={tr("MapPicker.poshuk_za_adresoiu")}
          placeholder={tr("MapPicker.napryklad_khreshchatyk_22_kyiv")}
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
          {isSearching ? <CircularProgress size={20} /> : tr("MapPicker.znaity")}
        </Button>
      </Box>
      {searchError && (
        <Typography variant="body2" color="error" sx={{ mb: 1 }}>
          {searchError}
        </Typography>
      )}
      {results?.length === 0 && (
        <Typography variant="body2" sx={{ mb: 1 }}>
          {tr("MapPicker.nichoho_ne_znaideno_utochnit")}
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
          {tr("MapPicker.kliknit_na_kartu_shchob")}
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
          isolation: "isolate", // шари карти не накривають панель «Зберегти»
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
