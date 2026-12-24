// Дерево меню — одне місце для бічного меню, сторінки «Довідники» й дерева доступів розробника.
// Вузол: key, label (ключ перекладу), icon; гілка має children, пункт — to.
//   access — ключ дозволу розробника (сервер: DeveloperPermissions). Без нього розробникові в чужій
//            компанії пункт не показується.
//   area   — зона ролі (utils/roles.js); owner — лише власник компанії; module — лише з увімкненим модулем;
//   real   — лише для справжньої компанії: під час показу сервер цих сторінок не віддає.
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import BurstModeRoundedIcon from "@mui/icons-material/BurstModeRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import HandshakeRoundedIcon from "@mui/icons-material/HandshakeRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import ImageSearchRoundedIcon from "@mui/icons-material/ImageSearchRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import LabelRoundedIcon from "@mui/icons-material/LabelRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import LocalGasStationRoundedIcon from "@mui/icons-material/LocalGasStationRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PhonelinkRoundedIcon from "@mui/icons-material/PhonelinkRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import SettingsSuggestRoundedIcon from "@mui/icons-material/SettingsSuggestRounded";
import SlideshowRoundedIcon from "@mui/icons-material/SlideshowRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import SwapVertRoundedIcon from "@mui/icons-material/SwapVertRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import { hasAccess, isAppDeveloper, ROLE_OWNER } from "../../utils/roles";
import { MODULES } from "../../features/modules/moduleNames";

const item = (to, label, icon, rest) => ({ key: to, to, label, icon, ...rest });
const branch = (key, label, icon, children, rest) => ({ key, label, icon, children, ...rest });

const DICTIONARY = "settings.dictionaries";
const dictionary = (to, label) => item(to, label, LabelRoundedIcon, { access: DICTIONARY });

/** Довідники за розділами: [назва розділу, пункти]. */
export const DICTIONARY_SECTIONS = [
  [
    "dictionaries.tools",
    [
      dictionary("/tool-types", "Menu.katehorii_instrumentu"),
      dictionary("/brands", "Menu.brendy_instrumentu"),
      dictionary("/models", "Menu.modeli_instrumentu"),
      dictionary("/tool-statuses", "Menu.statusy_instrumentu"),
    ],
  ],
  [
    "dictionaries.vehicles",
    [
      dictionary("/vehicle-categories", "Menu.katehorii_tekhniky"),
      dictionary("/vehicle-brands", "Menu.brendy_tekhniky"),
      dictionary("/vehicle-models", "Menu.modeli_tekhniky"),
      dictionary("/vehicle-statuses", "Menu.statusy_tekhniky"),
      dictionary("/vehicle-document-types", "Menu.typy_dokumentiv"),
    ],
  ],
  [
    "dictionaries.system",
    [dictionary("/action-types", "Menu.typy_dii"), dictionary("/photo-types", "Menu.typy_foto")],
  ],
];

// Гілка з власною сторінкою: назва відкриває сторінку, стрілка лише розгортає.
const dictionaries = (rest) =>
  branch(
    "dictionaries",
    "Menu.dovidnyky",
    CategoryRoundedIcon,
    DICTIONARY_SECTIONS.flatMap(([, items]) => items),
    { to: "/dictionaries", access: DICTIONARY, ...rest },
  );

const overview = item("/", "Menu.ohliad", DashboardRoundedIcon, { access: "overview" });

/** Власник компанії і адміністратор, а також розробник, який зайшов у чужу компанію. */
export const COMPANY_TREE = [
  overview,
  branch("tools", "Menu.instrument", BuildRoundedIcon, [
    item("/tools", "menu.catalog", Inventory2RoundedIcon, { access: "tools.catalog" }),
    item("/tool-assignments", "Menu.vydachi_ta_povernennia", SwapVertRoundedIcon, {
      access: "tools.assignments",
    }),
    item("/tool-transfers", "Menu.peredachi", SwapHorizRoundedIcon, { access: "tools.transfers" }),
    item("/photo-checks", "photoCheck.title", FactCheckRoundedIcon, {
      access: "tools.assignments",
      area: "reports",
    }),
    item("/tool-photos", "menu.photos", ImageRoundedIcon, { access: "tools.photos" }),
    item("/detected-tools", "Menu.rozpiznane", AutoAwesomeRoundedIcon, { access: "tools.detected" }),
    item("/photo-sessions", "PhotoSessionList.sesii_ziomky", BurstModeRoundedIcon, {
      access: "tools.photos",
      area: "catalog",
    }),
    item("/photos-for-detection", "PhotoForDetectionList.foto_dlia_rozpiznavannia", ImageSearchRoundedIcon, {
      access: "tools.photos",
      area: "catalog",
    }),
  ]),
  branch("fleet", "Menu.tekhnika", LocalShippingRoundedIcon, [
    item("/vehicles", "Menu.avtopark", LocalShippingRoundedIcon, { access: "fleet.vehicles" }),
    item("/fleet-search", "Menu.poshuk_za_nomerom", SearchRoundedIcon, { access: "fleet.vehicles" }),
    item("/vehicle-assignments", "Menu.zakriplennia", AssignmentIndRoundedIcon, {
      access: "fleet.assignments",
    }),
    item("/vehicle-transfers", "Menu.peredachi", SwapHorizRoundedIcon, { access: "fleet.transfers" }),
    item("/vehicle-couplings", "Menu.zchipky", LinkRoundedIcon, { access: "fleet.couplings" }),
    item("/vehicle-maintenance", "Menu.to_i_remont", BuildCircleRoundedIcon, { access: "fleet.maintenance" }),
    item("/vehicle-documents", "Menu.dokumenty", DescriptionRoundedIcon, { access: "fleet.documents" }),
    item("/fuel-logs", "Menu.zapravky", LocalGasStationRoundedIcon, { access: "fleet.fuel" }),
  ]),
  branch("damage", "menu.damage_debts", ReportProblemRoundedIcon, [
    item("/damage-reports", "damage.title", ReportProblemRoundedIcon, {
      access: "damage.reports",
      area: "reports",
    }),
    item("/tool-valuations", "Menu.materialna_vidpovidalnist", PaidRoundedIcon, {
      access: "damage.liabilities",
      area: "reports",
    }),
    item("/overdue-report", "Menu.prostrochennia", ScheduleRoundedIcon, {
      access: "damage.overdue",
      area: "reports",
    }),
  ]),
  // Додаткові модулі — пункти верхнього рівня, лише коли ввімкнені.
  item("/work-time", "Menu.robochyi_chas", AccessTimeRoundedIcon, {
    access: "people.hours",
    area: "people",
    module: MODULES.workTime,
  }),
  item("/work-reports", "Menu.fotozvity", PhotoCameraRoundedIcon, {
    access: "work.reports",
    area: "people",
    module: MODULES.workReport,
  }),
  item("/rentals", "Menu.orenda", HandshakeRoundedIcon, {
    access: "work.rentals",
    area: "people",
    module: MODULES.toolRental,
  }),
  branch("people", "menu.people_places", PeopleAltRoundedIcon, [
    item("/users", "Menu.pratsivnyky", BadgeRoundedIcon, { access: "people.users", area: "people" }),
    item("/roles", "Menu.roli", AdminPanelSettingsRoundedIcon, { area: "people" }),
    item("/sync-problems", "Menu.dii_z_telefoniv", PhonelinkRoundedIcon, {
      access: "people.sync",
      area: "people",
    }),
    item("/locations", "Menu.lokatsii", LocationOnRoundedIcon, {
      access: "people.locations",
      area: "locations",
    }),
    item("/location-types", "Menu.typy_lokatsii", CategoryRoundedIcon, {
      access: DICTIONARY,
      area: "locations",
    }),
  ]),
  branch("settings", "menu.settings", SettingsSuggestRoundedIcon, [
    dictionaries({ area: "catalog" }),
    item("/requests", "requests.title", SupportAgentRoundedIcon, { area: "people", real: true }),
    item("/contours", "contours.title", PhotoCameraRoundedIcon, {
      access: "settings.contours",
      area: "catalog",
    }),
    item("/import", "Menu.import_z_excel", UploadFileRoundedIcon, {
      access: "settings.import",
      area: "people",
    }),
    item("/edit-policy", "editpolicy.title", ScheduleRoundedIcon, { access: "people.hours", area: "people" }),
    item("/modules", "Menu.moduli", ExtensionRoundedIcon, { access: "settings.modules", owner: true }),
    item("/company", "menu.company", ApartmentRoundedIcon, { owner: true }),
    item("/developer-access", "devaccess.title", KeyRoundedIcon, { owner: true, real: true }),
  ]),
];

const SYSTEM_DICTIONARIES = dictionaries();

/** Розробник застосунку: лише системні налаштування, без даних компаній. */
export const DEVELOPER_TREE = [
  overview,
  branch("system", "Menu.systema", SettingsSuggestRoundedIcon, [
    item("/detection-limit", "Menu.limit_rozpiznavan", SpeedRoundedIcon),
    {
      ...SYSTEM_DICTIONARIES,
      children: [...SYSTEM_DICTIONARIES.children, dictionary("/location-types", "Menu.typy_lokatsii")],
    },
    item("/translations", "Menu.translations", TranslateRoundedIcon),
    item("/developer-companies", "devaccess.companies", ApartmentRoundedIcon),
    item("/contours", "contours.title", PhotoCameraRoundedIcon),
    item("/requests", "requests.title", SupportAgentRoundedIcon),
    item("/showcase", "showcase.title", SlideshowRoundedIcon),
  ]),
];

const prune = (nodes, allowed) =>
  nodes.flatMap((node) => {
    if (!node.children) return allowed(node) ? [node] : [];
    const children = prune(node.children, allowed);
    // Гілка без пунктів не показується; гілка з власною сторінкою підкоряється тим самим правилам.
    return children.length > 0 && (!node.to || allowed(node)) ? [{ ...node, children }] : [];
  });

/**
 * Дерево для ролі. visiting — доступ, з яким розробник зайшов у компанію (або null);
 * showcase — іде показ вигаданої компанії; isEnabled — чи ввімкнено модуль компанії.
 */
export const treeFor = (role, { visiting = null, showcase = false, isEnabled = () => true } = {}) => {
  if (isAppDeveloper(role)) return DEVELOPER_TREE;
  return prune(COMPANY_TREE, (node) => {
    if (node === overview) return true;
    if (node.real && showcase) return false;
    if (node.area && !hasAccess(role, node.area)) return false;
    if (node.module && !isEnabled(node.module)) return false;
    // Пункт без ключа дозволу розробникові-гостю не показується ніколи.
    if (visiting) return Boolean(visiting.permissions[node.access]);
    return !node.owner || role === ROLE_OWNER;
  });
};

/** Усі пункти підряд, разом із гілками, що мають власну сторінку. */
export const flatten = (nodes) =>
  nodes.flatMap((node) => [...(node.to ? [node] : []), ...(node.children ? flatten(node.children) : [])]);

/** Чи відкрито сторінку пункту: сам список, картку, створення чи правку. */
export const matches = (node, pathname) =>
  Boolean(node.to) &&
  (node.to === "/" ? pathname === "/" : pathname === node.to || pathname.startsWith(`${node.to}/`));

/** Ключі гілок від кореня до відкритого пункту: ["settings", "dictionaries"]; null — такого пункту немає. */
export const branchesTo = (nodes, pathname) => {
  for (const node of nodes) {
    if (matches(node, pathname)) return node.children ? [node.key] : [];
    const inner = node.children && branchesTo(node.children, pathname);
    if (inner) return [node.key, ...inner];
  }
  return null;
};

/**
 * Дерево доступів розробника: ті самі гілки, порядок і назви, що й у меню власника компанії. Один дозвіл — один
 * рядок; also — інші пункти меню, які він теж відкриває. Дозвіл, якого немає в меню, лишається у своїй
 * гілці (або в окремій наприкінці), тож нові дозволи сервера не губляться.
 */
export const accessTree = (sections) => {
  const left = new Map(sections.map((section) => [section.key, section]));
  // Дозвіл, що відкриває цілу гілку («Довідники»), належить їй, а не окремому пункту вище в меню («Типи локацій»).
  const home = new Map();
  for (const node of flatten(COMPANY_TREE))
    if (node.children || !home.has(node.access)) home.set(node.access, node.key);
  const row = (node) => {
    const section = left.get(node.access);
    if (!section || home.get(node.access) !== node.key) return [];
    left.delete(node.access);
    const own = flatten([node]);
    const also = flatten(COMPANY_TREE).filter(
      (other) => other.access === section.key && !own.includes(other),
    );
    return [{ ...section, label: node.label, icon: node.icon, also: also.map((other) => other.label) }];
  };
  const rows = COMPANY_TREE.map((node) =>
    node.children
      ? { key: node.key, label: node.label, icon: node.icon, children: node.children.flatMap(row) }
      : row(node)[0],
  );
  for (const section of left.values()) {
    const extra = { ...section, label: `devaccess.item.${section.key}`, also: [] };
    const group = rows.find((node) => node?.children && node.key === section.group);
    if (group) group.children.push(extra);
    else rows.push({ key: section.group, label: `devaccess.group.${section.group}`, children: [extra] });
  }
  return rows.filter((node) => node && node.children?.length !== 0);
};
