import { useState } from "react";
import { useSidebarState, usePermissions } from "react-admin";
import { Link, useLocation } from "react-router-dom";
import {
  Box,
  ClickAwayListener,
  Divider,
  Grow,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
  Popper,
  Typography,
} from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import SettingsSuggestRoundedIcon from "@mui/icons-material/SettingsSuggestRounded";
import { hasAccess, isAppDeveloper, ROLE_OWNER } from "../../utils/roles";
import { MODULES, useModules } from "../../features/modules/useModules";
import { tr } from "../../i18n";

// Меню з двох рівнів: основні модулі видно завжди, підпункти відкриваються
// КЛІКОМ по модулю (не наведенням) і закриваються кліком поза меню — так
// підменю не «стрибає» під курсором при русі мишею через список.
// Новий модуль додається одним записом у GROUPS.
// Підсвічений пункт завжди рівно один — який саме, вирішує CustomMenu.
const MenuGroup = ({ icon, label, items, open, expanded, highlighted, onToggle }) => {
  // Якір Popper тримаємо в стані (а не в ref): читати ref під час рендера
  // не можна, а Popper потрібен сам DOM-вузол.
  const [anchorEl, setAnchorEl] = useState(null);
  const location = useLocation();

  if (items.length === 0) return null;

  // Клавіатура: Esc і Tab закривають підменю й повертають фокус на модуль. Події з Popper
  // доходять сюди, бо React передає їх за деревом компонентів, а не за DOM.
  const handleKeyDown = (event) => {
    if (!expanded || (event.key !== "Escape" && event.key !== "Tab")) return;
    // Tab із самої кнопки модуля не перехоплюємо: фокус має піти далі по меню.
    if (event.key === "Escape" || !anchorEl?.contains(event.target)) {
      event.preventDefault();
      anchorEl?.focus();
    }
    onToggle();
  };

  return (
    <Box onKeyDown={handleKeyDown}>
      <ListItemButton
        ref={setAnchorEl}
        onClick={onToggle}
        selected={highlighted}
        aria-expanded={expanded}
        aria-haspopup="menu"
        sx={{
          borderRadius: 1,
          mx: 0.5,
          my: 0.25,
          // Смужка активного модуля — світлий відтінок акценту: на насиченому
          // фоні активного пункта він видимий в обох темах.
          borderLeft: 3,
          borderColor: highlighted ? "primary.light" : "transparent",
        }}
      >
        {/* Колір успадковується: в активному пункті він білий (тема, MuiDrawer). */}
        <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
          {icon}
        </ListItemIcon>
        {open && (
          <>
            <ListItemText
              primary={label}
              primaryTypographyProps={{ fontWeight: highlighted ? 700 : 500, color: "inherit" }}
            />
            <ChevronRightRoundedIcon
              fontSize="small"
              sx={{
                color: highlighted ? "inherit" : "text.disabled",
                transform: expanded ? "rotate(90deg)" : "none",
                transition: "transform 180ms ease, color 180ms ease",
              }}
            />
          </>
        )}
      </ListItemButton>

      <Popper
        open={expanded}
        anchorEl={anchorEl}
        placement="right-start"
        // modifiers без flip: підменю лишається праворуч і не переставляється.
        modifiers={[{ name: "offset", options: { offset: [0, 6] } }]}
        transition
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
      >
        {({ TransitionProps }) => (
          <Grow {...TransitionProps} timeout={180} style={{ transformOrigin: "left top" }}>
            <Paper elevation={8} sx={{ minWidth: 244, overflow: "hidden" }}>
              {/* Заголовок відокремлений від пунктів фоном і лінією, щоб не
                  читався як ще один клікабельний пункт меню. */}
              <Box
                sx={{
                  px: 2,
                  py: 1,
                  bgcolor: "action.hover",
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="overline"
                  sx={{ fontWeight: 700, color: "text.secondary", letterSpacing: 0.8 }}
                >
                  {label}
                </Typography>
              </Box>
              <MenuList dense autoFocusItem sx={{ pt: 0.5 }}>
                {items.map((item) => (
                  <MenuItem
                    key={item.to}
                    component={Link}
                    to={item.to}
                    selected={location.pathname.startsWith(item.to)}
                    onClick={onToggle}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </MenuList>
            </Paper>
          </Grow>
        )}
      </Popper>
    </Box>
  );
};

export const CustomMenu = () => {
  const [open] = useSidebarState();
  const { permissions } = usePermissions();
  const location = useLocation();

  // Відкрита лише одна група; вибір пункту або клік поза меню її закриває.
  const [expandedKey, setExpandedKey] = useState(null);

  const canCatalog = hasAccess(permissions, "catalog");
  const canReports = hasAccess(permissions, "reports");
  const canLocations = hasAccess(permissions, "locations");
  const canPeople = hasAccess(permissions, "people");
  const { isEnabled } = useModules();

  // Пункти додаткових модулів з'являються, лише коли модуль увімкнено;
  // керує модулями тільки замовник.
  const moduleItems = canPeople
    ? [
        ...(isEnabled(MODULES.workTime) ? [{ to: "/work-time", label: tr("Menu.robochyi_chas") }] : []),
        ...(isEnabled(MODULES.workReport) ? [{ to: "/work-reports", label: tr("Menu.fotozvity") }] : []),
        ...(isEnabled(MODULES.toolRental) ? [{ to: "/rentals", label: tr("Menu.orenda") }] : []),
        ...(permissions === ROLE_OWNER ? [{ to: "/modules", label: tr("Menu.keruvannia_moduliamy") }] : []),
      ]
    : [];

  // Розробнику застосунку — лише системні налаштування, без даних компаній.
  const systemGroup = {
    key: "system",
    label: tr("Menu.systema"),
    icon: <SettingsSuggestRoundedIcon />,
    items: hasAccess(permissions, "system")
      ? [
          { to: "/detection-limit", label: tr("Menu.limit_rozpiznavan") },
          { to: "/translations", label: tr("Menu.translations") },
        ]
      : [],
  };

  const groups = isAppDeveloper(permissions) ? [systemGroup] : [
    {
      key: "tools",
      label: tr("Menu.instrument"),
      icon: <BuildRoundedIcon />,
      items: [
        { to: "/tools", label: tr("Menu.kataloh_instrumentu") },
        { to: "/tool-assignments", label: tr("Menu.vydachi_ta_povernennia") },
        { to: "/tool-transfers", label: tr("Menu.peredachi") },
        { to: "/tool-photos", label: tr("Menu.foto_instrumentu") },
        { to: "/detected-tools", label: tr("Menu.rozpiznane") },
      ],
    },
    {
      key: "fleet",
      label: tr("Menu.tekhnika"),
      icon: <LocalShippingRoundedIcon />,
      items: [
        { to: "/vehicles", label: tr("Menu.avtopark") },
        { to: "/fleet-search", label: tr("Menu.poshuk_za_nomerom") },
        { to: "/vehicle-assignments", label: tr("Menu.zakriplennia") },
        { to: "/vehicle-transfers", label: tr("Menu.peredachi") },
        { to: "/vehicle-couplings", label: tr("Menu.zchipky") },
        { to: "/vehicle-maintenance", label: tr("Menu.to_i_remont") },
        { to: "/vehicle-documents", label: tr("Menu.dokumenty") },
        { to: "/fuel-logs", label: tr("Menu.zapravky") },
      ],
    },
    {
      key: "reports",
      label: tr("Menu.zvitnist"),
      icon: <AssessmentRoundedIcon />,
      items: canReports
        ? [
            { to: "/overdue-report", label: tr("Menu.prostrochennia") },
            { to: "/tool-valuations", label: tr("Menu.materialna_vidpovidalnist") },
          ]
        : [],
    },
    {
      key: "dictionaries",
      label: tr("Menu.dovidnyky"),
      icon: <CategoryRoundedIcon />,
      items: canCatalog
        ? [
            { to: "/tool-types", label: tr("Menu.katehorii_instrumentu") },
            { to: "/brands", label: tr("Menu.brendy_instrumentu") },
            { to: "/models", label: tr("Menu.modeli_instrumentu") },
            { to: "/tool-statuses", label: tr("Menu.statusy_instrumentu") },
            { to: "/vehicle-categories", label: tr("Menu.katehorii_tekhniky") },
            { to: "/vehicle-brands", label: tr("Menu.brendy_tekhniky") },
            { to: "/vehicle-models", label: tr("Menu.modeli_tekhniky") },
            { to: "/vehicle-statuses", label: tr("Menu.statusy_tekhniky") },
            { to: "/vehicle-document-types", label: tr("Menu.typy_dokumentiv") },
            { to: "/action-types", label: tr("Menu.typy_dii") },
            { to: "/photo-types", label: tr("Menu.typy_foto") },
          ]
        : [],
    },
    {
      key: "locations",
      label: tr("Menu.lokatsii"),
      icon: <LocationOnRoundedIcon />,
      items: canLocations
        ? [
            { to: "/locations", label: tr("Menu.lokatsii") },
            { to: "/location-types", label: tr("Menu.typy_lokatsii") },
          ]
        : [],
    },
    {
      key: "people",
      label: tr("Menu.liudy"),
      icon: <PeopleAltRoundedIcon />,
      items: canPeople
        ? [
            { to: "/users", label: tr("Menu.pratsivnyky") },
            { to: "/sync-problems", label: tr("Menu.dii_z_telefoniv") },
            { to: "/roles", label: tr("Menu.roli") },
          ]
        : [],
    },
    {
      key: "modules",
      label: tr("Menu.moduli"),
      icon: <ExtensionRoundedIcon />,
      items: moduleItems,
    },
    {
      key: "import",
      label: tr("Menu.import"),
      icon: <UploadFileRoundedIcon />,
      // Імпорт з Excel доступний власнику й адміністратору (сервер перевіряє роль і підписку).
      items: canPeople ? [{ to: "/import", label: tr("Menu.import_z_excel") }] : [],
    },
  ];

  // Підсвічуємо рівно один пункт. Поки відкрите контекстне підменю — це його
  // модуль; щойно підменю зникає, підсвітка повертається до модуля поточної
  // сторінки. Двох підсвічених пунктів одночасно не буває.
  const activeKey =
    groups.find((group) => group.items.some((item) => location.pathname.startsWith(item.to)))?.key ??
    null;

  const highlightedKey = expandedKey ?? activeKey;
  const isDashboard = location.pathname === "/" && highlightedKey === null;

  return (
    // Клік поза меню закриває відкрите підменю.
    <ClickAwayListener onClickAway={() => setExpandedKey(null)}>
      <List sx={{ pt: 1 }}>
        <ListItemButton
          component={Link}
          to="/"
          selected={isDashboard}
          onClick={() => setExpandedKey(null)}
          sx={{
            borderRadius: 1,
            mx: 0.5,
            my: 0.25,
            borderLeft: 3,
            borderColor: isDashboard ? "primary.light" : "transparent",
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
            <DashboardRoundedIcon />
          </ListItemIcon>
          {open && <ListItemText primary={tr("Menu.ohliad")} primaryTypographyProps={{ fontWeight: 500 }} />}
        </ListItemButton>

        <Divider sx={{ my: 1 }} />

        {groups.map((group) => (
          <MenuGroup
            key={group.key}
            icon={group.icon}
            label={group.label}
            items={group.items}
            open={open}
            expanded={expandedKey === group.key}
            highlighted={highlightedKey === group.key}
            onToggle={() => setExpandedKey((current) => (current === group.key ? null : group.key))}
          />
        ))}
      </List>
    </ClickAwayListener>
  );
};
