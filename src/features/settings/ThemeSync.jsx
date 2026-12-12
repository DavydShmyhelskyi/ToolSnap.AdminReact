import { useEffect, useRef } from "react";
import { usePermissions } from "react-admin";
import { useThemeSettings } from "../../theme/themeSettingsContext";
import { loadPreferences, savePreferences } from "../../i18n/preferences";

// Тема й колір живуть у профілі: після входу беремо їх із сервера, зміни відправляємо назад.
export const ThemeSync = () => {
  const { permissions } = usePermissions();
  const { mode, accent, accents, setMode, setAccent } = useThemeSettings();
  const loaded = useRef(false);

  useEffect(() => {
    if (!permissions) return;
    let cancelled = false;
    loadPreferences().then((preferences) => {
      if (cancelled) return;
      if (preferences?.theme === "light" || preferences?.theme === "dark") setMode(preferences.theme);
      const tone = accents?.find((a) => a.main.toLowerCase() === preferences?.accentColor?.toLowerCase());
      if (tone) setAccent(tone.key);
      loaded.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, [permissions, accents, setMode, setAccent]);

  useEffect(() => {
    const tone = accents?.find((a) => a.key === accent);
    if (loaded.current && tone) savePreferences({ theme: mode, accentColor: tone.main });
  }, [mode, accent, accents]);

  return null;
};
