// Мова, тема й колір живуть у профілі на сервері, щоб бути однаковими на всіх пристроях.
import { fetchWithRetry } from "../admin/dataProvider";
import { API_URL } from "../config";

export const savePreferences = async (preferences) => {
  try {
    await fetchWithRetry(`${API_URL}/auth/preferences`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preferences),
    });
  } catch {
    // Без зв'язку вибір лишається в цьому браузері.
  }
};

// Тему, мову й мову компанії читають різні частини сторінки одночасно: їм вистачає одного запиту.
let loading = null;
export const loadPreferences = () => {
  loading ??= read().finally(() => {
    loading = null;
  });
  return loading;
};

const read = async () => {
  try {
    const response = await fetchWithRetry(`${API_URL}/auth/preferences`, { method: "GET" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
};
