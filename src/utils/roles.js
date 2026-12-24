import { tr } from "../i18n";
// Ролі та розмежування доступу в адмін-панелі.
//
// УВАГА: це розмежування лише на рівні UI. Права перевіряє сервер: власник і
// адміністратор проходять політику CompanyAdmin, працівнику панель недоступна.

export const ROLE_OWNER = "owner";
export const ROLE_ADMIN = "admin";
export const ROLE_WORKER = "worker";
// Розробник застосунку: у панелі — лише системні налаштування (ліміт розпізнавань),
// жодних даних компаній.
export const ROLE_APP_DEVELOPER = "appdeveloper";

// Роль приходить із JWT-клейма як назва рядка з таблиці roles, тому приймаємо
// і англійські, і українські написання.
const ROLE_ALIASES = {
  owner: ROLE_OWNER,
  super_admin: ROLE_OWNER,
  superadmin: ROLE_OWNER,
  власник: ROLE_OWNER,
  замовник: ROLE_OWNER,
  "власник компанії": ROLE_OWNER,

  admin: ROLE_ADMIN,
  administrator: ROLE_ADMIN,
  company_admin: ROLE_ADMIN,
  адміністратор: ROLE_ADMIN,

  worker: ROLE_WORKER,
  user: ROLE_WORKER,
  employee: ROLE_WORKER,
  робітник: ROLE_WORKER,
  працівник: ROLE_WORKER,

  appdeveloper: ROLE_APP_DEVELOPER,
  app_developer: ROLE_APP_DEVELOPER,
};

export const normalizeRole = (raw) => ROLE_ALIASES[(raw || "").trim().toLowerCase()] ?? null;

export const ROLE_LABELS = {
  [ROLE_OWNER]: tr("roles.zamovnyk"),
  [ROLE_ADMIN]: tr("roles.administrator"),
  [ROLE_WORKER]: tr("roles.robitnyk"),
  [ROLE_APP_DEVELOPER]: tr("roles.rozrobnyk_zastosunku"),
};

export const roleLabel = (title) => ROLE_LABELS[normalizeRole(title)] ?? title;

// Зони доступу, якими оперує меню та реєстрація ресурсів:
//   catalog    — інструменти, довідники (категорії, бренди, моделі, статуси)
//   operations — видачі, повернення, передачі, детекції, фото
//   reports    — прострочення, оцінка втрат
//   finance    — рішення по втратах (компенсація, списання)
//   people     — користувачі та ролі
//   locations  — локації та їх типи
//   system     — системні налаштування (ліміт розпізнавань), лише розробник застосунку
const PERMISSIONS = {
  [ROLE_OWNER]: {
    catalog: true,
    operations: true,
    reports: true,
    finance: true,
    people: true,
    locations: true,
  },
  [ROLE_ADMIN]: {
    catalog: true,
    operations: true,
    reports: true,
    finance: true,
    people: true,
    locations: true,
  },
  [ROLE_WORKER]: {
    catalog: false,
    operations: true, // взяття / повернення / передача + свої інструменти
    reports: false,
    finance: false,
    people: false,
    locations: false,
  },
  [ROLE_APP_DEVELOPER]: {
    catalog: false,
    operations: false,
    reports: false,
    finance: false,
    people: false,
    locations: false,
    system: true,
  },
};

export const hasAccess = (role, area) => {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  return Boolean(PERMISSIONS[normalized]?.[area]);
};

export const isOwner = (role) => normalizeRole(role) === ROLE_OWNER;
export const isWorker = (role) => normalizeRole(role) === ROLE_WORKER;
export const isAppDeveloper = (role) => normalizeRole(role) === ROLE_APP_DEVELOPER;

// Панель — для власника компанії й адміністратора; розробник застосунку бачить лише свій розділ.
export const isAllowedInAdmin = (role) =>
  [ROLE_OWNER, ROLE_ADMIN, ROLE_APP_DEVELOPER].includes(normalizeRole(role));
