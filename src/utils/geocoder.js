import { GEOCODE_KEY } from "./tokenManager";

// Геокодування через Nominatim (OpenStreetMap): спільне для карти локації й імпорту.
// Правила сервісу: не більше одного запиту на секунду, без пошуку на кожну літеру,
// повторні адреси беремо з кешу, а не питаємо ще раз.
const BASE_URL = "https://nominatim.openstreetmap.org";
const HEADERS = { "Accept-Language": "uk,en-US;q=0.9,en;q=0.8" };

export const reverseGeocode = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `${BASE_URL}/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      { headers: HEADERS },
    );
    if (!response.ok) throw new Error("Geocoding failed");
    const data = await response.json();
    return data.address || null;
  } catch (error) {
    console.error("Error reverse geocoding:", error);
    return null;
  }
};

// Пошук місць за адресою. Місця поблизу `near` ([широта, довгота]) показуються першими.
export const searchAddress = async (query, near, limit = 5) => {
  const params = new URLSearchParams({ format: "json", q: query, addressdetails: "1", limit: String(limit) });
  if (near) {
    const [latitude, longitude] = near;
    params.set("viewbox", [longitude - 0.5, latitude + 0.5, longitude + 0.5, latitude - 0.5].join(","));
  }
  const response = await fetch(`${BASE_URL}/search?${params}`, { headers: HEADERS });
  if (!response.ok) throw new Error("Geocoding failed");
  return response.json();
};

// Адреса точки: вулиця, номер будинку й населений пункт; для місця без вулиці — його назва.
export const formatAddress = (address, fallback = "") => {
  const street = [address?.road || address?.street, address?.house_number].filter(Boolean).join(" ");
  if (!street) return fallback;
  return [street, address?.city || address?.town || address?.village].filter(Boolean).join(", ");
};

// ---- пакетне визначення координат для імпорту -------------------------------

const CACHE_KEY = GEOCODE_KEY;
export const PAUSE_MS = 1100;
export const MAX_LOOKUPS = 100;

const normalize = (address) => address.trim().toLowerCase().replace(/\s+/g, " ");

const readCache = () => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(CACHE_KEY) ?? "{}");
  } catch {
    return {};
  }
};

const writeCache = (cache) => {
  try {
    globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Кеш лише пришвидшує роботу: якщо сховище недоступне, обходимось без нього.
  }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const hasValue = (value) => value !== null && value !== undefined && String(value).trim() !== "";

/**
 * Для рядків із адресою, але без координат визначає їх за адресою (у браузері, щоб не
 * навантажувати сервер). Однакові адреси шукаємо один раз, знайдене кешуємо, між
 * запитами тримаємо паузу. Повертає нові рядки та перелік рядків без координат.
 */
export const fillCoordinates = async (
  rows,
  { onProgress, lookup = searchAddress, pause = PAUSE_MS, limit = MAX_LOOKUPS } = {},
) => {
  const cache = readCache();
  const pending = new Map(); // адреса → усі рядки з нею
  rows.forEach((row) => {
    const address = row.cells.address;
    if (!hasValue(address) || hasValue(row.cells.latitude) || hasValue(row.cells.longitude)) return;
    const key = normalize(address);
    if (!pending.has(key)) pending.set(key, []);
    pending.get(key).push(row);
  });

  const found = new Map();
  const notFound = [];
  let requests = 0;
  let done = 0;
  try {
    for (const [key, group] of pending) {
      done += 1;
      onProgress?.(done, pending.size);
      if (cache[key]) {
        found.set(key, cache[key]);
        continue;
      }
      if (requests >= limit) {
        group.forEach((row) => notFound.push({ row: row.row, address: row.cells.address, reason: "limit" }));
        continue;
      }
      if (requests > 0) await wait(pause);
      requests += 1;
      const [best] = await lookup(group[0].cells.address, null, 1);
      if (best) {
        const point = { latitude: Number(best.lat), longitude: Number(best.lon) };
        cache[key] = point;
        found.set(key, point);
      } else {
        group.forEach((row) =>
          notFound.push({ row: row.row, address: row.cells.address, reason: "notFound" }),
        );
      }
    }
  } finally {
    // Служба могла відмовити посередині: знайдене лишається, і повтор почне з того самого місця.
    if (requests > 0) writeCache(cache);
  }

  const filled = rows.map((row) => {
    const point = hasValue(row.cells.address) ? found.get(normalize(row.cells.address)) : null;
    if (!point || hasValue(row.cells.latitude) || hasValue(row.cells.longitude)) return row;
    return {
      ...row,
      cells: { ...row.cells, latitude: String(point.latitude), longitude: String(point.longitude) },
    };
  });
  return { rows: filled, notFound, lookups: requests };
};
