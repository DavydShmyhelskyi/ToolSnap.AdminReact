import { DEVELOPER_COMPANY_KEY as KEY, tokenManager } from "../../utils/tokenManager";
import { isAppDeveloper } from "../../utils/roles";
import { showcaseUser } from "../showcase/showcase";
import { tr } from "../../i18n";

// Компанія, дані якої зараз дивиться розробник (за виданим власником компанії доступом).
// Чужий запис, що лишився в браузері, власника компанії чи адміністратора не стосується. Вкладка з презентацією теж
// його не бере: компанію могли відкрити в сусідній вкладці, а показ не має перескочити на справжні дані.
export const developerCompany = () => {
  if (!isAppDeveloper(tokenManager.getUserInfo()?.role) || showcaseUser()) return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY));
    return stored && new Date(stored.expiresAt) > new Date() ? stored : null;
  } catch {
    return null;
  }
};

const storedId = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY));
    return stored && new Date(stored.expiresAt) > new Date() ? stored.companyId : null;
  } catch {
    return null;
  }
};
// Чию компанію показує саме ця вкладка: сховище спільне, і в іншій вкладці з неї могли вийти чи зайти в іншу.
const tabCompanyId = storedId();

// Компанія вкладки вже не та, що у сховищі, або строк доступу вийшов. Без її заголовка запит пішов би від імені
// розробника (новий бренд став би спільним для всіх), з чужим — в іншу компанію: зупиняємо його.
export const leaveIfChanged = () => {
  if (!isAppDeveloper(tokenManager.getUserInfo()?.role) || showcaseUser() || storedId() === tabCompanyId)
    return;
  window.location.assign("/");
  throw new Error(tr("devaccess.expired"));
};

/** Чи може розробник-гість змінювати розділ (рівень «редагування»). Для своїх людей компанії — завжди так. */
export const canEditHere = (access) => {
  const company = developerCompany();
  return !company || company.permissions[access] === "edit";
};

export const enterCompany = (company) => {
  window.localStorage.setItem(KEY, JSON.stringify(company));
  window.location.assign("/");
};

export const leaveCompany = () => {
  window.localStorage.removeItem(KEY);
  window.location.assign("/");
};
