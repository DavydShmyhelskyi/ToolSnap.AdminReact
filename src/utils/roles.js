// Ролі та розмежування доступу в адмін-панелі.
//
// УВАГА: це розмежування працює на рівні UI (що показуємо й що дозволяємо
// натиснути). Сервер наразі захищає більшість ендпоінтів атрибутом
// [Authorize(Roles = "admin")], тому робітник, який зайде у веб-панель,
// отримає 403 на більшості списків. Щоб ролі запрацювали наскрізно, сервер
// має роздавати ці ж ролі у JWT і послабити атрибути (див. скіл toolsnap-server).

export const ROLE_OWNER = "owner";
export const ROLE_ADMIN = "admin";
export const ROLE_WORKER = "worker";

// Роль приходить із JWT-клейма як назва рядка з таблиці roles, тому приймаємо
// і англійські, і українські написання.
const ROLE_ALIASES = {
  owner: ROLE_OWNER,
  super_admin: ROLE_OWNER,
  superadmin: ROLE_OWNER,
  власник: ROLE_OWNER,

  admin: ROLE_ADMIN,
  administrator: ROLE_ADMIN,
  company_admin: ROLE_ADMIN,
  адміністратор: ROLE_ADMIN,

  worker: ROLE_WORKER,
  user: ROLE_WORKER,
  employee: ROLE_WORKER,
  робітник: ROLE_WORKER,
  працівник: ROLE_WORKER,
};

export const normalizeRole = (raw) => ROLE_ALIASES[(raw || "").trim().toLowerCase()] ?? null;

export const ROLE_LABELS = {
  [ROLE_OWNER]: "Власник",
  [ROLE_ADMIN]: "Адміністратор",
  [ROLE_WORKER]: "Робітник",
};

// Зони доступу, якими оперує меню та реєстрація ресурсів:
//   catalog    — інструменти, довідники (категорії, бренди, моделі, статуси)
//   operations — видачі, повернення, передачі, детекції, фото
//   reports    — прострочення, оцінка втрат
//   finance    — рішення по втратах (компенсація, списання)
//   people     — користувачі та ролі
//   locations  — локації та їх типи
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
    finance: false, // компенсацію/списання затверджує власник
    people: false,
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
};

export const hasAccess = (role, area) => {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  return Boolean(PERMISSIONS[normalized]?.[area]);
};

export const isOwner = (role) => normalizeRole(role) === ROLE_OWNER;
export const isWorker = (role) => normalizeRole(role) === ROLE_WORKER;

// Чи взагалі пускаємо цю роль у веб-панель.
export const isAllowedInAdmin = (role) => normalizeRole(role) !== null;
