import { createContext, useContext } from 'react';
import { ACCENTS, DEFAULT_ACCENT, buildTheme } from './theme';

// Контекст і хук лежать окремо від провайдера: файл з компонентом має
// експортувати лише компоненти (react-refresh).
export const ThemeSettingsContext = createContext(null);

const FALLBACK = {
  mode: 'light',
  accent: DEFAULT_ACCENT,
  accents: ACCENTS,
  theme: buildTheme(),
  setMode: () => {},
  setAccent: () => {},
  toggleMode: () => {},
};

/** Поточні налаштування теми (режим, акцент) і дії їх зміни. */
export const useThemeSettings = () => useContext(ThemeSettingsContext) ?? FALLBACK;
