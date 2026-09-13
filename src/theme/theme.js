import { createTheme } from '@mui/material/styles';

// Тема збирається з двох параметрів: режим (світлий/темний) і акцент.
// Акцент задає одразу primary (кнопки, активне меню, посилання) і secondary
// (додаткові плитки, виділення), тому вибір кольору видно по всій панелі,
// а не в одному місці. Набір і збереження вибору - у theme/ThemeSettings.jsx.
export const ACCENTS = [
  {
    key: 'indigo',
    label: 'Класичний синій',
    main: '#1d4ed8',
    dark: '#0b1a4a',
    light: '#5b7cfa',
    secondary: { main: '#d2691e', dark: '#9a4a12', light: '#f2a765' },
  },
  {
    key: 'teal',
    label: 'Смарагдовий',
    main: '#0f766e',
    dark: '#06312e',
    light: '#4db6ac',
    secondary: { main: '#e0a020', dark: '#a06f12', light: '#f5cd72' },
  },
  {
    key: 'violet',
    label: 'Фіолетовий',
    main: '#6d28d9',
    dark: '#2a1055',
    light: '#a78bfa',
    secondary: { main: '#db2777', dark: '#9d174d', light: '#f472b6' },
  },
  {
    key: 'amber',
    label: 'Бурштиновий',
    main: '#b45309',
    dark: '#3d1c02',
    light: '#f0a350',
    secondary: { main: '#0e7490', dark: '#08475a', light: '#4aacc4' },
  },
  {
    key: 'crimson',
    label: 'Малиновий',
    main: '#be123c',
    dark: '#4a0518',
    light: '#f16a8b',
    secondary: { main: '#1d4ed8', dark: '#122a7a', light: '#5b7cfa' },
  },
  {
    key: 'forest',
    label: 'Зелений',
    main: '#15803d',
    dark: '#052e16',
    light: '#5ec27f',
    secondary: { main: '#b45309', dark: '#7c3803', light: '#e39b4d' },
  },
  {
    key: 'slate',
    label: 'Графітовий',
    main: '#334155',
    dark: '#0f172a',
    light: '#7c8ba1',
    secondary: { main: '#0891b2', dark: '#065f74', light: '#4cc0d9' },
  },
];

export const DEFAULT_ACCENT = ACCENTS[0].key;

export const findAccent = (key) => ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];

// Напівпрозорий колір із hex — для підсвіток, які мають працювати в обох режимах.
const alpha = (hex, value) => {
  const clean = hex.replace('#', '');
  const int = parseInt(clean, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${value})`;
};

export const buildTheme = ({ mode = 'light', accent = DEFAULT_ACCENT } = {}) => {
  const tone = findAccent(accent);
  const isDark = mode === 'dark';

  // Бічна панель і шапка у світлому режимі спираються на темний відтінок
  // акценту, у темному — на загальний темний фон, щоб контраст не «плив».
  const surfaceDark = isDark ? '#0a0f1f' : tone.dark;
  const pageBg = isDark ? '#0e1424' : '#eef2f7';
  const paperBg = isDark ? '#161d31' : '#ffffff';
  const textMain = isDark ? '#e8edf9' : '#0b1a4a';
  const textSecondary = isDark ? '#9aa6c2' : '#4b5565';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.10)' : alpha(tone.dark, 0.08);

  // Поверхня бічної панелі: фон, колір тексту й активний пункт описані разом,
  // бо застосовуються двома шляхами (MuiDrawer + RaSidebar).
  const sidebarSurface = {
    background: surfaceDark,
    color: isDark ? '#dbe3f7' : '#e5edff',
    borderRight: `1px solid ${alpha(tone.light, 0.16)}`,
    // Активний пункт: суцільний насичений акцент, білий текст та іконка —
    // однаково в згорнутому й розгорнутому стані панелі.
    '& .MuiListItemButton-root.Mui-selected': {
      backgroundColor: tone.main,
      color: '#ffffff',
      '& .MuiListItemIcon-root': { color: '#ffffff' },
    },
    '& .MuiListItemButton-root.Mui-selected:hover': {
      backgroundColor: tone.main,
      backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.16))',
    },
  };

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? tone.light : tone.main,
        dark: tone.dark,
        light: tone.light,
        contrastText: isDark ? '#0b1020' : '#ffffff',
      },
      secondary: {
        main: tone.secondary.main,
        dark: tone.secondary.dark,
        light: tone.secondary.light,
        contrastText: '#ffffff',
      },
      background: { default: pageBg, paper: paperBg },
      text: { primary: textMain, secondary: textSecondary },
      divider: borderColor,
    },
    typography: {
      fontFamily: '"Manrope", "Segoe UI", "Helvetica Neue", sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      button: { fontWeight: 700, textTransform: 'none' },
    },
    shape: { borderRadius: 14 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: pageBg,
            backgroundImage: isDark
              ? `radial-gradient(1000px 520px at 0% 0%, ${alpha(tone.main, 0.22)}, transparent 62%), radial-gradient(900px 500px at 100% 0%, ${alpha(
                  tone.secondary.main,
                  0.16
                )}, transparent 60%)`
              : `radial-gradient(1000px 500px at 0% 0%, ${alpha(tone.main, 0.1)}, transparent 60%), radial-gradient(900px 500px at 100% 0%, ${alpha(
                  tone.secondary.main,
                  0.14
                )}, transparent 60%)`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${borderColor}`,
            boxShadow: isDark
              ? '0 12px 30px rgba(0, 0, 0, 0.45)'
              : `0 12px 30px ${alpha(tone.dark, 0.08)}`,
          },
        },
      },
      // Картки у сітці: акуратний підйом при наведенні (пункт «анімації»).
      MuiCard: {
        styleOverrides: {
          root: {
            transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 12, paddingInline: 18 },
        },
      },
      // «Створити» — суцільна насичена кнопка. За замовчуванням react-admin
      // малює її текстом у palette.primary.main, а в темній темі це світлий
      // відтінок акценту — звідси блідий вигляд. Насичений тон + білий текст
      // дають однаковий колір у світлій і темній темі та контраст за WCAG.
      RaCreateButton: {
        styleOverrides: {
          root: {
            backgroundColor: tone.main,
            color: '#ffffff',
            '&:hover': {
              backgroundColor: tone.main,
              backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.16))',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: `linear-gradient(90deg, ${surfaceDark} 0%, ${alpha(tone.main, isDark ? 0.55 : 0.85)} 60%, ${
              isDark ? tone.dark : tone.main
            } 100%)`,
            color: '#ffffff',
            boxShadow: 'none',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: sidebarSurface,
        },
      },
      // react-admin малює бічну панель власним стилем
      // `.RaSidebar-root .MuiPaper-root { background-color: transparent }`.
      // Він специфічніший за MuiDrawer.paper, тому фон звідти не доходив:
      // лишався світлий фон сторінки, а світлий текст на ньому зникав.
      // Повторюємо ту саму специфічність — і фон із текстом знову збігаються.
      RaSidebar: {
        styleOverrides: {
          root: {
            '& .MuiPaper-root': sidebarSurface,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            marginInline: 8,
            transition: 'background-color 160ms ease, color 160ms ease',
            // Поза бічною панеллю (напр. історія на екрані деталей) фон
            // світлий, тому білий текст тут не нав'язуємо — колір лишається
            // успадкованим. Білий діє лише всередині шухляди (MuiDrawer).
            '&.Mui-selected': {
              backgroundColor: alpha(tone.main, isDark ? 0.28 : 0.14),
            },
            '&.Mui-selected:hover': {
              backgroundColor: alpha(tone.main, isDark ? 0.36 : 0.2),
            },
          },
        },
      },
      // Активний пункт спливного підменю фарбуємо акцентом.
      MuiMenuItem: {
        styleOverrides: {
          root: {
            '&.Mui-selected': {
              backgroundColor: alpha(tone.main, 0.14),
              color: isDark ? tone.light : tone.main,
              fontWeight: 700,
            },
            '&.Mui-selected:hover': {
              backgroundColor: alpha(tone.main, 0.22),
            },
          },
        },
      },
    },
  });
};

// Тема за замовчуванням — для точок входу, яким не потрібен вибір кольору.
const theme = buildTheme();

export default theme;
