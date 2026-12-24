import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { ACCENTS, DEFAULT_ACCENT, buildTheme, findAccent } from "./theme";
import { ThemeSettingsContext } from "./themeSettingsContext";

const STORAGE_KEY = "toolsnap.theme.v2";
// Раніше типовий синій записувався сам, без вибору людини, тож його замінює колір бренду;
// інші кольори з попереднього запису вибирали свідомо — їх лишаємо.
const OLD_STORAGE_KEY = "toolsnap.theme";
const OLD_DEFAULT = "indigo";

// Вибір користувача живе в localStorage, щоб тема не скидалась між сесіями.
const readSettings = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const old = raw ? null : window.localStorage.getItem(OLD_STORAGE_KEY);
    if (!raw && !old) return { mode: "light", accent: DEFAULT_ACCENT };

    const parsed = JSON.parse(raw ?? old);
    return {
      mode: parsed.mode === "dark" ? "dark" : "light",
      accent: old && parsed.accent === OLD_DEFAULT ? DEFAULT_ACCENT : findAccent(parsed.accent).key,
    };
  } catch {
    return { mode: "light", accent: DEFAULT_ACCENT };
  }
};

/**
 * Провайдер теми: тримає режим і акцент, збирає MUI-тему поверх buildTheme
 * і віддає її вниз. Сам <Admin> також отримує цю тему (AdminApp), інакше
 * react-admin підставив би власну й вибір користувача не було б видно.
 */
export const ThemeSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Приватний режим браузера — просто лишаємо тему на цю сесію.
    }
  }, [settings]);

  const setMode = useCallback((mode) => setSettings((s) => ({ ...s, mode })), []);
  const setAccent = useCallback((accent) => setSettings((s) => ({ ...s, accent })), []);
  const toggleMode = useCallback(
    () => setSettings((s) => ({ ...s, mode: s.mode === "dark" ? "light" : "dark" })),
    [],
  );

  const theme = useMemo(() => buildTheme(settings), [settings]);

  const value = useMemo(
    () => ({ ...settings, accents: ACCENTS, theme, setMode, setAccent, toggleMode }),
    [settings, theme, setMode, setAccent, toggleMode],
  );

  return (
    <ThemeSettingsContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeSettingsContext.Provider>
  );
};
