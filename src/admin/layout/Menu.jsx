import { createElement, useState } from "react";
import { useSidebarState, usePermissions } from "react-admin";
import { Link, useLocation } from "react-router-dom";
import {
  Badge,
  Box,
  ClickAwayListener,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Popper,
  Typography,
} from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import SettingsSuggestRoundedIcon from "@mui/icons-material/SettingsSuggestRounded";
import { hasAccess, isAppDeveloper, ROLE_OWNER } from "../../utils/roles";
import { MODULES, useModules } from "../../features/modules/useModules";
import { tr } from "../../i18n";

import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import HandshakeRoundedIcon from "@mui/icons-material/HandshakeRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import SwapVertRoundedIcon from "@mui/icons-material/SwapVertRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import LocalGasStationRoundedIcon from "@mui/icons-material/LocalGasStationRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import PhonelinkRoundedIcon from "@mui/icons-material/PhonelinkRounded";
import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import { useAttention } from "../../features/attention/useAttention";
import SlideshowRoundedIcon from "@mui/icons-material/SlideshowRounded";
import { developerCompany, MENU_PERMISSIONS } from "../../features/developer/company";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";

// Меню з двох рівнів. У розгорнутій панелі група розкривається вниз на місці, відкритими можуть
// лишатися кілька, стан запам'ятовується. У згорнутій — спливне меню.
const STORAGE_KEY = "toolsnap.menu";

const readOpen = () => {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(STORAGE_KEY)) ?? []);
  } catch {
    return new Set();
  }
};

// Лічильник на куті іконки — лише в згорнутому меню.
const Count = ({ count, children }) => (
  <Badge badgeContent={count} color="error" max={99} invisible={!count}
    slotProps={{ badge: count ? { role: "img", "aria-label": tr("attention.count", { count }) } : {} }}>
    {children}
  </Badge>
);

// Окрема колонка праворуч у кожному рядку: назва переноситься й під лічильник не заходить.
const Pill = ({ count }) => (
  <Box sx={{ width: 24, flexShrink: 0, display: "flex", justifyContent: "flex-end" }}>
    {count > 0 && (
      <Box component="span" role="img" aria-label={tr("attention.count", { count })}
        sx={{ minWidth: 20, height: 20, px: 0.5, borderRadius: 10, bgcolor: "error.main",
          color: "error.contrastText", fontSize: 11, fontWeight: 700, lineHeight: "20px", textAlign: "center" }}>
        {count > 99 ? "99+" : count}
      </Box>
    )}
  </Box>
);

// Місце під стрілку групи, щоб лічильники всіх рядків стояли в одну колонку.
const Chevron = ({ children }) => (
  <Box sx={{ width: 16, flexShrink: 0, display: "flex", justifyContent: "center" }}>{children}</Box>
);

const textSx = { minWidth: 0, "& .MuiListItemText-primary": { whiteSpace: "normal", overflowWrap: "break-word" } };

const rowSx = (highlighted) => ({
  borderRadius: 1,
  pr: 0.5,
  mx: 0.5,
  my: 0.25,
  // Смужка активного пункту — світлий відтінок акценту: видима в обох темах.
  borderLeft: 3,
  borderColor: highlighted ? "primary.light" : "transparent",
});

const SubItem = ({ item, count, onClick }) => {
  const location = useLocation();
  const selected = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);

  return (
    <ListItemButton
      role="menuitem"
      component={Link}
      to={item.to}
      selected={selected}
      onClick={onClick}
      sx={{ ...rowSx(selected), pl: 3, py: 0.25 }}
    >
      <ListItemIcon sx={{ minWidth: 28, color: "inherit", "& svg": { fontSize: 18 } }}>{item.icon}</ListItemIcon>
      <ListItemText primary={item.label} sx={textSx} slotProps={{ primary: { variant: "body2" } }} />
      <Pill count={count} />
      <Chevron />
    </ListItemButton>
  );
};

const MenuGroup = ({ icon, label, items, sidebarOpen, expanded, highlighted, counts, onToggle, onClose }) => {
  // Якір Popper тримаємо в стані (а не в ref): читати ref під час рендера
  // не можна, а Popper потрібен сам DOM-вузол.
  const [anchorEl, setAnchorEl] = useState(null);

  if (items.length === 0) return null;
  const total = items.reduce((sum, item) => sum + (counts[item.to] ?? 0), 0);

  // Клавіатура: Esc закриває групу й повертає фокус на неї. У спливному меню так само діє Tab.
  const handleKeyDown = (event) => {
    if (!expanded || (event.key !== "Escape" && (sidebarOpen || event.key !== "Tab"))) return;
    if (event.key === "Escape" || !anchorEl?.contains(event.target)) {
      event.preventDefault();
      anchorEl?.focus();
    }
    onClose();
  };

  const list = (
    <List role="menu" aria-label={label} dense disablePadding>
      {items.map((item) => (
        <SubItem
          key={item.to}
          item={item}
          count={counts[item.to]}
          onClick={sidebarOpen ? undefined : onClose}
        />
      ))}
    </List>
  );

  return (
    <Box onKeyDown={handleKeyDown}>
      <ListItemButton
        ref={setAnchorEl}
        onClick={onToggle}
        selected={highlighted && !sidebarOpen}
        aria-expanded={expanded}
        aria-haspopup="menu"
        aria-label={sidebarOpen ? undefined : label}
        sx={rowSx(highlighted)}
      >
        {/* Колір успадковується: в активному пункті він білий (тема, MuiDrawer). */}
        <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
          {sidebarOpen ? icon : <Count count={total}>{icon}</Count>}
        </ListItemIcon>
        {sidebarOpen && (
          <>
            <ListItemText
              primary={label}
              sx={textSx}
              slotProps={{ primary: { sx: { fontWeight: highlighted ? 700 : 500 } } }}
            />
            {/* Сума підпунктів видна й тоді, коли група розгорнута. */}
            <Pill count={total} />
            <Chevron>
              <ChevronRightRoundedIcon
                fontSize="small"
                sx={{
                  // Меню темне в обох темах: колір його тексту, а не теми сторінки.
                  color: "inherit",
                  opacity: 0.75,
                  transform: expanded ? "rotate(90deg)" : "none",
                  transition: "transform 180ms ease",
                }}
              />
            </Chevron>
          </>
        )}
      </ListItemButton>

      {sidebarOpen ? (
        <Collapse in={expanded} unmountOnExit>
          {list}
        </Collapse>
      ) : (
        <Popper
          open={expanded}
          anchorEl={anchorEl}
          placement="right-start"
          modifiers={[{ name: "offset", options: { offset: [0, 6] } }]}
          sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
        >
          <Paper elevation={8} sx={{ minWidth: 244, py: 0.5 }}>
            <Typography variant="overline" sx={{ px: 2, fontWeight: 700, color: "text.secondary" }}>
              {label}
            </Typography>
            {list}
          </Paper>
        </Popper>
      )}
    </Box>
  );
};

export const CustomMenu = () => {
  const [sidebarOpen] = useSidebarState();
  const { permissions } = usePermissions();
  const location = useLocation();
  const { counts } = useAttention();
  const { isEnabled } = useModules();

  const [openGroups, setOpenGroups] = useState(readOpen);
  const [flyout, setFlyout] = useState(null);

  const save = (next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // Приватний режим — стан живе лише до перезавантаження.
    }
    return next;
  };
  const toggle = (key) => {
    if (!sidebarOpen) return setFlyout((current) => (current === key ? null : key));
    setOpenGroups((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return save(next);
    });
  };
  const close = (key) => {
    setFlyout(null);
    if (sidebarOpen)
      setOpenGroups((current) => {
        const next = new Set(current);
        next.delete(key);
        return save(next);
      });
  };

  // Розробник у чужій компанії бачить лише видані йому пункти.
  const visiting = developerCompany();
  const granted = (entry) => !visiting || Boolean(visiting.permissions[MENU_PERMISSIONS[entry.to]]);

  const canCatalog = hasAccess(permissions, "catalog");
  const canReports = hasAccess(permissions, "reports");
  const canLocations = hasAccess(permissions, "locations");
  const canPeople = hasAccess(permissions, "people");
  const isOwner = permissions === ROLE_OWNER;

  const item = (to, label, icon) => ({ to, label: tr(label), icon: createElement(icon) });
  const group = (key, label, icon, items) => ({ key, label: tr(label), icon: createElement(icon), items });

  // Додаткові модулі — окремі пункти верхнього рівня, лише коли ввімкнені.
  const modules = canPeople
    ? [
        ...(isEnabled(MODULES.workTime) ? [item("/work-time", "Menu.robochyi_chas", AccessTimeRoundedIcon)] : []),
        ...(isEnabled(MODULES.workReport) ? [item("/work-reports", "Menu.fotozvity", PhotoCameraRoundedIcon)] : []),
        ...(isEnabled(MODULES.toolRental) ? [item("/rentals", "Menu.orenda", HandshakeRoundedIcon)] : []),
      ]
    : [];

  const groups = [
    group("tools", "Menu.instrument", BuildRoundedIcon, [
      item("/tools", "menu.catalog", Inventory2RoundedIcon),
      item("/tool-assignments", "Menu.vydachi_ta_povernennia", SwapVertRoundedIcon),
      item("/tool-transfers", "Menu.peredachi", SwapHorizRoundedIcon),
      item("/tool-photos", "menu.photos", ImageRoundedIcon),
      item("/detected-tools", "Menu.rozpiznane", AutoAwesomeRoundedIcon),
    ]),
    group("fleet", "Menu.tekhnika", LocalShippingRoundedIcon, [
      item("/vehicles", "Menu.avtopark", LocalShippingRoundedIcon),
      item("/fleet-search", "Menu.poshuk_za_nomerom", SearchRoundedIcon),
      item("/vehicle-assignments", "Menu.zakriplennia", AssignmentIndRoundedIcon),
      item("/vehicle-transfers", "Menu.peredachi", SwapHorizRoundedIcon),
      item("/vehicle-couplings", "Menu.zchipky", LinkRoundedIcon),
      item("/vehicle-maintenance", "Menu.to_i_remont", BuildCircleRoundedIcon),
      item("/vehicle-documents", "Menu.dokumenty", DescriptionRoundedIcon),
      item("/fuel-logs", "Menu.zapravky", LocalGasStationRoundedIcon),
    ]),
    group("damage", "menu.damage_debts", ReportProblemRoundedIcon, canReports
      ? [
          item("/damage-reports", "damage.title", ReportProblemRoundedIcon),
          item("/tool-valuations", "Menu.materialna_vidpovidalnist", PaidRoundedIcon),
          item("/overdue-report", "Menu.prostrochennia", ScheduleRoundedIcon),
        ]
      : []),
  ];

  const tail = [
    group("people", "menu.people_places", PeopleAltRoundedIcon, [
      ...(canPeople
        ? [
            item("/users", "Menu.pratsivnyky", BadgeRoundedIcon),
            item("/roles", "Menu.roli", AdminPanelSettingsRoundedIcon),
            item("/sync-problems", "Menu.dii_z_telefoniv", PhonelinkRoundedIcon),
          ]
        : []),
      ...(canLocations
        ? [
            item("/locations", "Menu.lokatsii", LocationOnRoundedIcon),
            item("/location-types", "Menu.typy_lokatsii", CategoryRoundedIcon),
          ]
        : []),
    ]),
    group("settings", "menu.settings", SettingsSuggestRoundedIcon, [
      ...(canCatalog ? [item("/dictionaries", "Menu.dovidnyky", CategoryRoundedIcon)] : []),
      ...(canPeople && !visiting ? [item("/requests", "requests.title", SupportAgentRoundedIcon)] : []),
      ...(canCatalog ? [item("/contours", "contours.title", PhotoCameraRoundedIcon)] : []),
      ...(canPeople ? [item("/import", "Menu.import_z_excel", UploadFileRoundedIcon)] : []),
      ...(canPeople ? [item("/edit-policy", "editpolicy.title", ScheduleRoundedIcon)] : []),
      ...(canPeople && !visiting ? [item("/showcase", "showcase.title", SlideshowRoundedIcon)] : []),
      ...(isOwner
        ? [
            item("/modules", "Menu.moduli", ExtensionRoundedIcon),
            item("/company", "menu.company", ApartmentRoundedIcon),
            item("/developer-access", "devaccess.title", KeyRoundedIcon),
          ]
        : []),
    ]),
  ];

  // Розробнику застосунку — лише системні налаштування, без даних компаній.
  const developer = [
    group("system", "Menu.systema", SettingsSuggestRoundedIcon, hasAccess(permissions, "system")
      ? [
          item("/detection-limit", "Menu.limit_rozpiznavan", SpeedRoundedIcon),
          item("/dictionaries", "Menu.dovidnyky", CategoryRoundedIcon),
          item("/translations", "Menu.translations", TranslateRoundedIcon),
          item("/developer-companies", "devaccess.companies", ApartmentRoundedIcon),
          item("/contours", "contours.title", PhotoCameraRoundedIcon),
          item("/requests", "requests.title", SupportAgentRoundedIcon),
        ]
      : []),
  ];

  const renderGroup = (source) => {
    // key передається окремо: React не дозволяє розгортати його разом з іншими властивостями.
    const { key, ...entry } = { ...source, items: source.items.filter(granted) };
    const active = entry.items.some((i) => location.pathname.startsWith(i.to));
    return (
      <MenuGroup
        key={key}
        {...entry}
        sidebarOpen={sidebarOpen}
        expanded={sidebarOpen ? openGroups.has(key) : flyout === key}
        highlighted={active}
        counts={counts}
        onToggle={() => toggle(key)}
        onClose={() => close(key)}
      />
    );
  };

  const single = (entry) => {
    const selected = entry.to === "/" ? location.pathname === "/" : location.pathname.startsWith(entry.to);
    return (
      <ListItemButton
        key={entry.to}
        component={Link}
        to={entry.to}
        selected={selected}
        aria-label={sidebarOpen ? undefined : entry.label}
        onClick={() => setFlyout(null)}
        sx={rowSx(selected)}
      >
        <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
          {sidebarOpen ? entry.icon : <Count count={counts[entry.to]}>{entry.icon}</Count>}
        </ListItemIcon>
        {sidebarOpen && (
          <>
            <ListItemText primary={entry.label} sx={textSx} slotProps={{ primary: { sx: { fontWeight: 500 } } }} />
            <Pill count={counts[entry.to]} />
            <Chevron />
          </>
        )}
      </ListItemButton>
    );
  };

  return (
    // Клік поза меню закриває спливне меню згорнутої панелі.
    <ClickAwayListener onClickAway={() => setFlyout(null)}>
      {/* nav, а не ul: серед пунктів є посилання, кнопки й роздільник, а не лише li. */}
      <List component="nav" sx={{ pt: 1 }}>
        {single(item("/", "Menu.ohliad", DashboardRoundedIcon))}
        <Divider sx={{ my: 1 }} />
        {isAppDeveloper(permissions) ? (
          developer.map(renderGroup)
        ) : (
          <>
            {groups.map(renderGroup)}
            {modules.filter(granted).map(single)}
            {tail.map(renderGroup)}
          </>
        )}
      </List>
    </ClickAwayListener>
  );
};
