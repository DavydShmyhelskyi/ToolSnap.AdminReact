// Компанія, дані якої зараз дивиться розробник (за виданим замовником доступом).
const KEY = "toolsnap.developerCompany";

export const developerCompany = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY));
    return stored && new Date(stored.expiresAt) > new Date() ? stored : null;
  } catch {
    return null;
  }
};

export const enterCompany = (company) => {
  window.localStorage.setItem(KEY, JSON.stringify(company));
  window.location.assign("/");
};

export const leaveCompany = () => {
  window.localStorage.removeItem(KEY);
  window.location.assign("/");
};

// Пункт меню → ключ дозволу. Пункти без ключа розробникові не показуються.
export const MENU_PERMISSIONS = {
  "/tools": "tools.catalog",
  "/tool-assignments": "tools.assignments",
  "/tool-transfers": "tools.transfers",
  "/tool-photos": "tools.photos",
  "/detected-tools": "tools.detected",
  "/vehicles": "fleet.vehicles",
  "/fleet-search": "fleet.vehicles",
  "/vehicle-assignments": "fleet.assignments",
  "/vehicle-transfers": "fleet.transfers",
  "/vehicle-couplings": "fleet.couplings",
  "/vehicle-maintenance": "fleet.maintenance",
  "/vehicle-documents": "fleet.documents",
  "/fuel-logs": "fleet.fuel",
  "/tool-valuations": "damage.liabilities",
  "/overdue-report": "damage.overdue",
  "/damage-reports": "damage.reports",
  "/contours": "settings.contours",
  "/edit-policy": "people.hours",
  "/work-time": "people.hours",
  "/work-reports": "work.reports",
  "/rentals": "work.rentals",
  "/users": "people.users",
  "/sync-problems": "people.sync",
  "/locations": "people.locations",
  "/location-types": "settings.dictionaries",
  "/dictionaries": "settings.dictionaries",
  "/import": "settings.import",
  "/modules": "settings.modules",
};
