import { createElement } from "react";
import { FormToolbar } from "../components/FormToolbar";
import { ListEmpty } from "../components/ListEmpty";
import { createTheme } from "@mui/material/styles";
import { dateLocale, tr } from "../i18n";
import { seriesTones, stateTones } from "./tones";

// Тема збирається з двох параметрів: режим (світлий/темний) і акцент.
// Акцент задає одразу primary (кнопки, активне меню, посилання) і secondary
// (додаткові плитки, виділення), тому вибір кольору видно по всій панелі,
// а не в одному місці. Набір і збереження вибору - у theme/ThemeSettings.jsx.
// Поля форм: однакова висота й відступи, підказка не налазить на підпис наступного поля.
const formFields = {
  "& .MuiFormControl-root": { marginTop: 4, marginBottom: 8 },
  "& .MuiFormHelperText-root": { marginBottom: 2 },
  "& .MuiInputBase-root:not(.MuiInputBase-multiline)": { minHeight: 52 },
};

export const ACCENTS = [
  {
    // Колір бренду, той самий у застосунку (ToolSnap.Flutter/lib/ui/core/theme.dart). Меню й шапка
    // спираються на темний графіт, щоб помаранчевий лишався акцентом, а не заливкою всього екрана.
    key: "brand",
    label: tr("theme.brand"),
    main: "#c2410c",
    dark: "#1f1a17",
    light: "#ff9a5c",
    secondary: { main: "#0e6b85", dark: "#08475a", light: "#5cc3dc" },
  },
  {
    key: "indigo",
    label: tr("theme.klasychnyi_synii"),
    main: "#1d4ed8",
    dark: "#0b1a4a",
    light: "#5b7cfa",
    secondary: { main: "#c2410c", dark: "#9a4a12", light: "#f2a765" },
  },
  {
    key: "teal",
    label: tr("theme.smarahdovyi"),
    main: "#0f766e",
    dark: "#06312e",
    light: "#4db6ac",
    secondary: { main: "#8f5b07", dark: "#a06f12", light: "#f5cd72" },
  },
  {
    key: "violet",
    label: tr("theme.fioletovyi"),
    main: "#6d28d9",
    dark: "#2a1055",
    light: "#a78bfa",
    secondary: { main: "#be185d", dark: "#9d174d", light: "#f472b6" },
  },
  {
    key: "amber",
    label: tr("theme.burshtynovyi"),
    main: "#a84d08",
    dark: "#3d1c02",
    light: "#f0a350",
    secondary: { main: "#0e7490", dark: "#08475a", light: "#4aacc4" },
  },
  {
    key: "crimson",
    label: tr("theme.malynovyi"),
    main: "#be123c",
    dark: "#4a0518",
    light: "#f16a8b",
    secondary: { main: "#1d4ed8", dark: "#122a7a", light: "#5b7cfa" },
  },
  {
    key: "forest",
    label: tr("theme.zelenyi"),
    main: "#14763a",
    dark: "#052e16",
    light: "#5ec27f",
    secondary: { main: "#a84d08", dark: "#7c3803", light: "#e39b4d" },
  },
  {
    key: "slate",
    label: tr("theme.hrafitovyi"),
    main: "#334155",
    dark: "#0f172a",
    light: "#7c8ba1",
    secondary: { main: "#0e7490", dark: "#065f74", light: "#4cc0d9" },
  },
];

export const DEFAULT_ACCENT = ACCENTS[0].key;

export const findAccent = (key) => ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];

// Напівпрозорий колір із hex — для підсвіток, які мають працювати в обох режимах.
const alpha = (hex, value) => {
  const clean = hex.replace("#", "");
  const int = parseInt(clean, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${value})`;
};

export const buildTheme = ({ mode = "light", accent = DEFAULT_ACCENT } = {}) => {
  const tone = findAccent(accent);
  const isDark = mode === "dark";

  // Бічна панель і шапка у світлому режимі спираються на темний відтінок
  // акценту, у темному — на загальний темний фон, щоб контраст не «плив».
  const surfaceDark = isDark ? "#0a0f1f" : tone.dark;
  const pageBg = isDark ? "#0e1424" : "#eef2f7";
  const paperBg = isDark ? "#161d31" : "#ffffff";
  const textMain = isDark ? "#e8edf9" : "#0b1a4a";
  const textSecondary = isDark ? "#9aa6c2" : "#4b5565";
  const borderColor = isDark ? "rgba(255, 255, 255, 0.10)" : alpha(tone.dark, 0.08);

  // Поверхня бічної панелі: фон, колір тексту й активний пункт описані разом,
  // бо мають змінюватися разом (RaSidebar).
  const sidebarSurface = {
    background: surfaceDark,
    color: isDark ? "#dbe3f7" : "#e5edff",
    borderRight: `1px solid ${alpha(tone.light, 0.16)}`,
    // Активний пункт: суцільний насичений акцент, білий текст та іконка —
    // однаково в згорнутому й розгорнутому стані панелі.
    "& .MuiListItemButton-root.Mui-selected": {
      backgroundColor: tone.main,
      color: "#ffffff",
      "& .MuiListItemIcon-root": { color: "#ffffff" },
    },
    "& .MuiListItemButton-root.Mui-selected:hover": {
      backgroundColor: tone.main,
      backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.16))",
    },
  };

  const states = stateTones(tone.main, [pageBg, paperBg], isDark);

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? tone.light : tone.main,
        dark: tone.dark,
        light: tone.light,
        contrastText: isDark ? "#0b1020" : "#ffffff",
      },
      // Як і primary: у темній темі - світлий відтінок із темним текстом. Насичені
      // відтінки на темному фоні й білий текст на них не дотягують до 4,5:1 (WCAG AA).
      secondary: {
        main: isDark ? tone.secondary.light : tone.secondary.main,
        dark: tone.secondary.dark,
        light: tone.secondary.light,
        contrastText: isDark ? "#0b1020" : "#ffffff",
      },
      ...states,
      series: seriesTones(tone.main, tone.secondary.main, paperBg, isDark),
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
      button: { fontWeight: 700, textTransform: "none" },
    },
    shape: { borderRadius: 14 },
    components: {
      // Єдиний h1 — заголовок сторінки в шапці; заголовки в самій сторінці йдуть одразу за ним.
      MuiTypography: {
        defaultProps: {
          variantMapping: { h4: "h2", h5: "h2", h6: "h2", subtitle1: "p", subtitle2: "p" },
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          // Сторінка як застосунок: документ не прокручується взагалі,
          // прокручується лише область контенту (RaLayout-content).
          // Інакше шапка й бічна панель лишались на місці (position: fixed),
          // а їхня підкладка їхала разом з документом і обривалась.
          "html, body": {
            height: "100%",
            overflow: "hidden",
          },
          // #root лишається прокручуваним: усередині панелі він ніколи не
          // переповнюється (RaLayout має рівно 100vh), зате сторінка входу
          // на низькому екрані не обріжеться.
          "#root": {
            height: "100%",
            overflow: "auto",
          },
          // Плитки карти бувають лише світлі: у темній темі перефарбовуємо їх, а позначки — ні.
          ...(isDark && {
            ".leaflet-tile-pane": { filter: "invert(1) hue-rotate(180deg) brightness(0.95) contrast(0.9)" },
            ".leaflet-container": { backgroundColor: "#161d31" },
            // #root: стилі Leaflet вантажаться пізніше й інакше перебивали б ці.
            "#root .leaflet-control-attribution": {
              backgroundColor: "rgba(22, 29, 49, 0.9)",
              color: "#c7cfe0",
              "& a": { color: "#9cc3ff" },
            },
            "#root .leaflet-bar a": {
              backgroundColor: "#1f2840",
              color: "#e8ecf5",
              borderBottomColor: "rgba(255,255,255,0.2)",
            },
          }),
          body: {
            backgroundColor: pageBg,
            backgroundImage: isDark
              ? `radial-gradient(1000px 520px at 0% 0%, ${alpha(tone.main, 0.22)}, transparent 62%), radial-gradient(900px 500px at 100% 0%, ${alpha(
                  tone.secondary.main,
                  0.16,
                )}, transparent 60%)`
              : `radial-gradient(1000px 500px at 0% 0%, ${alpha(tone.main, 0.1)}, transparent 60%), radial-gradient(900px 500px at 100% 0%, ${alpha(
                  tone.secondary.main,
                  0.14,
                )}, transparent 60%)`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${borderColor}`,
            boxShadow: isDark ? "0 12px 30px rgba(0, 0, 0, 0.45)" : `0 12px 30px ${alpha(tone.dark, 0.08)}`,
          },
        },
      },
      // Картки у сітці: акуратний підйом при наведенні (пункт «анімації»).
      MuiCard: {
        styleOverrides: {
          root: {
            transition: "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
          },
        },
      },
      // Автозаповнення браузера: типовий синій фон MUI (темна тема) чи Chrome (світла) ховав
      // підпис поля й зафарбовував лише частину поля з кнопкою. Лишаємо фон самого поля.
      MuiOutlinedInput: {
        styleOverrides: {
          input: {
            "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus": {
              WebkitBoxShadow: `0 0 0 100px ${paperBg} inset`,
              WebkitTextFillColor: textMain,
              caretColor: textMain,
              borderRadius: "inherit",
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 18,
            // Під курсором головна кнопка лишається свого кольору: palette.primary.dark майже чорний,
            // і «Зберегти» ставала схожою на іншу кнопку.
            // У темній темі — той самий насичений тон, що й у «Створити»: один вигляд головної кнопки.
            "&.MuiButton-containedPrimary:not(.Mui-disabled)": {
              backgroundColor: tone.main,
              color: "#ffffff",
            },
            "&.MuiButton-containedPrimary:hover": {
              backgroundColor: tone.main,
              backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.16))",
            },
          },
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
            color: "#ffffff",
            "&:hover": {
              backgroundColor: tone.main,
              backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.16))",
            },
          },
        },
      },
      // ------------------------------------------------------------------
      // Спільний вигляд УСІХ списків застосунку. Нові екрани успадковують
      // його автоматично — окремих стилів у кожному списку не потрібно.
      //
      // Ширина колонок керується класами (components/TableColumns.jsx):
      //   col-fit   — за вмістом, не росте (№, номери, статуси, дії)
      //   col-num   — за вмістом, вирівняне праворуч (числа)
      //   без класу — гнучка текстова колонка: ділить залишок ширини
      //               й обрізається трикрапкою, а не ламає розкладку
      // ------------------------------------------------------------------
      // Сторінки «порожньо», «доступ заборонено», «не знайдено»: типова напівпрозорість ховала текст.
      RaEmpty: {
        styleOverrides: {
          root: {
            "& .RaEmpty-message": { color: textSecondary },
            "& .RaEmpty-icon": { width: "5em", height: "5em" },
            "& .MuiTypography-h4": { fontSize: "1.25rem", fontWeight: 700 },
          },
        },
      },
      RaAccessDenied: {
        styleOverrides: {
          root: {
            "& .RaAccessDenied-message": { opacity: 1, color: textSecondary },
            "& .RaAccessDenied-icon": { width: "5em", height: "5em" },
          },
        },
      },
      RaNotFound: {
        styleOverrides: {
          root: {
            "& .RaNotFound-message": { opacity: 1, color: textSecondary, fontFamily: "inherit" },
            "& .RaNotFound-icon": { width: "5em", height: "5em" },
          },
        },
      },
      // Заготовки рядків під час завантаження: типові майже білі, у темній темі спалахували.
      RaPlaceholder: {
        styleOverrides: { root: { backgroundColor: alpha(textMain, 0.12), borderRadius: 4 } },
      },
      RaSimpleList: { defaultProps: { empty: createElement(ListEmpty) } },
      // Числа й дати — мовою панелі, а не браузера.
      RaDateField: { defaultProps: { locales: dateLocale() } },
      RaNumberField: { defaultProps: { locales: dateLocale() } },
      RaDatagrid: {
        defaultProps: { empty: createElement(ListEmpty) },
        styleOverrides: {
          root: {
            "& .RaDatagrid-table": {
              width: "100%",
              tableLayout: "auto",
            },

            // Заголовки: дрібніші, приглушені, з розрядкою — щоб дані
            // читались як головне, а підписи як службове.
            "& .RaDatagrid-headerCell": {
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              color: textSecondary,
              backgroundColor: "transparent",
              borderBottom: `1px solid ${borderColor}`,
              // Довгий підпис переноситься: інакше він, а не дані, задає ширину колонки.
              whiteSpace: "normal",
              lineHeight: 1.25,
              verticalAlign: "bottom",
              padding: "10px 8px",
            },

            // Колонка розкривання — лише кнопка: відступи підписів зсували б її.
            "& .RaDatagrid-expandHeader": { padding: 0, width: 48, verticalAlign: "middle" },

            // Тонкі роздільники замість жирних.
            "& .RaDatagrid-rowCell": {
              borderBottom: `1px solid ${alpha(tone.dark, isDark ? 0.5 : 0.06)}`,
              whiteSpace: "nowrap",
              maxWidth: "26ch",
              overflow: "hidden",
              textOverflow: "ellipsis",
              paddingLeft: 8,
              paddingRight: 8,
              // Текст у власному блоці: три крапки клітинки на нього не діють.
              "& > .MuiTypography-root": { overflow: "hidden", textOverflow: "ellipsis" },
            },

            // Легка зебра + підсвітка рядка під курсором.
            "& .RaDatagrid-rowOdd": {
              backgroundColor: alpha(tone.dark, isDark ? 0.16 : 0.02),
            },
            "& .RaDatagrid-row": {
              transition: "background-color 140ms ease",
            },
            "& .RaDatagrid-row:hover": {
              backgroundColor: alpha(tone.main, isDark ? 0.14 : 0.07),
            },

            // Перший стовпець (порядковий номер) — завжди за вмістом.
            "& .RaDatagrid-rowCell:first-of-type, & .RaDatagrid-headerCell:first-of-type": {
              width: "1%",
              whiteSpace: "nowrap",
            },

            // Клітинки з кнопками (редагувати / видалити) теж за вмістом і
            // притиснуті праворуч — решту ширини забирають текстові колонки,
            // тож дії опиняються біля правого краю таблиці.
            "& .RaDatagrid-rowCell:has(.MuiButtonBase-root)": {
              width: "1%",
              whiteSpace: "nowrap",
              textAlign: "right",
            },

            // Колонки за вмістом: width 1% у таблиці з auto-розкладкою
            // означає «стисни до вмісту», решту ширини заберуть гнучкі.
            "& .col-fit": {
              width: "1%",
              whiteSpace: "nowrap",
              maxWidth: "none",
            },
            "& .col-num": {
              width: "1%",
              whiteSpace: "nowrap",
              maxWidth: "none",
              textAlign: "right",
            },
            // Вага гнучких колонок — відсотками, тож таблиця лишається
            // адаптивною при зміні ширини вікна.
            "& .col-grow": { width: "18%" },
            "& .col-grow-lg": { width: "28%" },

            // Ключова колонка лишається на місці під час прокручування вбік. Фон непрозорий,
            // а зебра й підсвітка накладаються поверх нього.
            "& .col-key": { position: "sticky", left: 0, zIndex: 1, backgroundColor: paperBg },
            // Заголовки таблиці самі липкі (z-index 2), тож ключовий має бути вище за них.
            "& .RaDatagrid-headerCell.col-key": { backgroundColor: paperBg, zIndex: 3 },
            "& .RaDatagrid-rowOdd .col-key": {
              backgroundImage: `linear-gradient(${alpha(tone.dark, isDark ? 0.16 : 0.02)}, ${alpha(tone.dark, isDark ? 0.16 : 0.02)})`,
            },
            "& .RaDatagrid-row:hover .col-key": {
              backgroundImage: `linear-gradient(${alpha(tone.main, isDark ? 0.14 : 0.07)}, ${alpha(tone.main, isDark ? 0.14 : 0.07)})`,
            },
            // Другорядні колонки ховаються за шириною самої таблиці, а не вікна: меню
            // буває від 200 до 360 пікселів. В експорт вони все одно потрапляють.
            "@container (max-width: 1399.95px)": { "& .col-minor": { display: "none" } },
            "@container (max-width: 1099.95px)": { "& .col-minor2": { display: "none" } },
          },
        },
      },
      // Каркас: кожен рівень віддає висоту далі, а скрол лишається
      // тільки в RaLayout-content. min-height: 0 обов'язковий — без нього
      // flex-елемент відмовляється стискатися нижче свого вмісту.
      RaLayout: {
        styleOverrides: {
          root: {
            height: "100vh",
            minHeight: 0,
            // react-admin задає min-width: fit-content: широка таблиця тоді розпирала
            // всю сторінку за край вікна, а не прокручувалась у своїй картці.
            minWidth: 0,
            overflow: "hidden",

            "& .RaLayout-appFrame": {
              minHeight: 0,
              overflow: "hidden",
            },
            "& .RaLayout-contentWithSidebar": {
              minHeight: 0,
              // Без min-width: 0 широка таблиця розпирала сторінку за край вікна (тим
              // більше з широким меню): вона має прокручуватись у своїй картці.
              minWidth: 0,
              overflow: "hidden",
            },
            "& .RaLayout-content": {
              minHeight: 0,
              minWidth: 0,
              overflowY: "auto",
              overflowX: "hidden",
            },
          },
        },
      },
      RaList: {
        styleOverrides: {
          root: {
            "& .RaList-main": { minWidth: 0 },
            // Кнопка «+» на телефоні не закриває останній рядок: його можна прогорнути вище.
            "@media (max-width: 599.95px)": { paddingBottom: 88 },
            "& .RaList-content": { overflowX: "auto", containerType: "inline-size" },
          },
        },
      },
      // Форми: підказка під полем налазила на підпис наступного поля —
      // додаємо вертикальний проміжок між полями.
      RaSimpleForm: {
        // «Зберегти» й «Скасувати» під кожною формою; власна панель чи toolbar={false} важливіші.
        defaultProps: { toolbar: createElement(FormToolbar) },
        styleOverrides: { root: formFields },
      },
      RaTabbedForm: {
        styleOverrides: { root: formFields },
      },
      // Поля на всю ширину широкого екрана важко читати: форма не ширша за 760 px.
      // Телефон: мова є в профілі, а назві сторінки потрібне місце в шапці.
      RaLocalesMenuButton: {
        styleOverrides: { root: { "@media (max-width: 599.95px)": { display: "none" } } },
      },
      // Фільтри на телефоні стоять на тлі сторінки, а не на білому прямокутнику.
      RaListToolbar: {
        styleOverrides: { root: { "@media (max-width: 599.95px)": { backgroundColor: "transparent" } } },
      },
      RaTopToolbar: {
        styleOverrides: { root: { "@media (max-width: 599.95px)": { backgroundColor: "transparent" } } },
      },
      RaCreate: { styleOverrides: { root: { maxWidth: 760 } } },
      RaEdit: { styleOverrides: { root: { maxWidth: 760 } } },
      // Олівець редагування — нейтральний, темніє під курсором.
      // Червоний лишається виключно за видаленням.
      RaEditButton: {
        styleOverrides: {
          root: {
            color: textSecondary,
            "&:hover": {
              color: textMain,
              backgroundColor: alpha(tone.dark, isDark ? 0.3 : 0.06),
            },
          },
        },
      },
      // Панель фільтрів: пошук і випадні списки мусять мати однакову висоту.
      // Без цього SearchInput нижчий за SelectInput — вони різні за типом.
      RaFilterForm: {
        styleOverrides: {
          root: {
            alignItems: "center",
            "& .RaFilterFormInput-spacer": { display: "none" },
            // «Усі працівники» й «Усі категорії» мають вміщатися разом із кнопкою списку.
            "& .MuiAutocomplete-root": { minWidth: 200 },
            // Телефон: поля на всю ширину, а не вузьким стовпчиком ліворуч.
            "@media (max-width: 599.95px)": {
              "& .filter-field, & .RaFilterFormInput-body, & .filter-field .MuiFormControl-root, & .MuiAutocomplete-root":
                { width: "100%", marginRight: 0 },
            },
            "& .MuiFormControl-root": { marginTop: 0, marginBottom: 0 },
            "& .MuiInputBase-root": {
              height: 44,
              minHeight: 44,
            },
            "& .MuiInputBase-input": {
              paddingTop: 0,
              paddingBottom: 0,
              height: "100%",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
            },
            "& .MuiSelect-select": {
              paddingTop: 0,
              paddingBottom: 0,
              minHeight: "unset",
              display: "flex",
              alignItems: "center",
            },
            // Підпис у «згорнутому» стані MUI рахує під висоту 56px. Поля
            // фільтрів у нас 44px, тому підпис («Категорія», «Статус»)
            // з'їжджав угору — зсуваємо його на середину.
            "& .MuiInputLabel-root:not(.MuiInputLabel-shrink)": {
              transform: "translate(14px, 11px) scale(1)",
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
          // Мітки пишуться з великої літери, навіть коли сервер чи словник дає малу.
          label: { "&::first-letter": { textTransform: "uppercase" } },
        },
        // Залита мітка стану — м'яке тло й темніший текст того самого відтінку, як у таблицях.
        variants: Object.entries(states).map(([color, { soft, onSoft, line }]) => ({
          props: { color, variant: "filled" },
          style: {
            backgroundColor: soft,
            color: onSoft,
            border: `1px solid ${line}`,
            "&.MuiChip-clickable:hover, &.Mui-focusVisible": { backgroundColor: line },
            "& .MuiChip-deleteIcon, & .MuiChip-icon": { color: onSoft },
          },
        })),
      },
      // Типова темна тема робить сповіщення світлим, і світлий акцент кнопки на ньому не читався.
      // Телефон: повідомлення над панеллю «Зберегти / Скасувати», а не поверх неї.
      MuiSnackbar: { styleOverrides: { root: { "@media (max-width:599.95px)": { "&&": { bottom: 84 } } } } },
      MuiSnackbarContent: {
        styleOverrides: { root: isDark ? { backgroundColor: "#2b3554", color: textMain } : {} },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: `linear-gradient(90deg, ${surfaceDark} 0%, ${alpha(tone.main, isDark ? 0.55 : 0.85)} 60%, ${
              isDark ? tone.dark : tone.main
            } 100%)`,
            color: "#ffffff",
            boxShadow: "none",
          },
        },
      },
      // Темна поверхня — лише в бічної панелі (на телефоні теж RaSidebar): довідка імпорту — така сама
      // шухляда MUI, і вона має кольори сторінки. Специфічність та сама, що в react-admin
      // (`.RaSidebar-root .MuiPaper-root { background-color: transparent }`), інакше фон не діяв би.
      RaSidebar: {
        styleOverrides: {
          root: {
            // Sidebar має власний useScrollTrigger і при скролі піднімає себе
            // на -48px, підганяючись під шапку, що ховається. Наша шапка
            // alwaysOn і нікуди не зникає, тож компенсацію прибираємо —
            // інакше меню «зʼїжджає» вгору й ховає перший пункт.
            "&.RaSidebar-appBarCollapsed": {
              marginTop: 0,
              "@media (max-width:599.95px)": { marginTop: 0 },
            },
            // Панель тримає повну висоту вікна, тож темна смуга доходить
            // до низу, а не обривається там, де закінчується меню.
            // Документ більше не прокручується (див. RaLayout), тому
            // підкладка нікуди не від'їжджає.
            height: "100%",
            "& .RaSidebar-fixed": {
              height: "100%",
              overflowY: "auto",
            },
            // На широкому екрані панель починається під шапкою (48px): без цього
            // її низ виходить за вікно й останні пункти розгорнутого меню недоступні.
            "@media (min-width:600px)": {
              "& .RaSidebar-fixed": { height: "calc(100vh - 48px)" },
            },
            "& .MuiPaper-root": { ...sidebarSurface, height: "100%" },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            marginInline: 8,
            transition: "background-color 160ms ease, color 160ms ease",
            // Поза бічною панеллю (напр. історія на екрані деталей) фон
            // світлий, тому білий текст тут не нав'язуємо — колір лишається
            // успадкованим. Білий діє лише всередині бічної панелі.
            "&.Mui-selected": {
              backgroundColor: alpha(tone.main, isDark ? 0.28 : 0.14),
            },
            "&.Mui-selected:hover": {
              backgroundColor: alpha(tone.main, isDark ? 0.36 : 0.2),
            },
          },
        },
      },
      // Активний пункт спливного підменю фарбуємо акцентом.
      MuiMenuItem: {
        styleOverrides: {
          root: {
            "&.Mui-selected": {
              backgroundColor: alpha(tone.main, isDark ? 0.28 : 0.14),
              color: textMain,
              fontWeight: 700,
            },
            "&.Mui-selected:hover": {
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
