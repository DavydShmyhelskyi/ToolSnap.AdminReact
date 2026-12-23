import { DEVELOPER_COMPANY_KEY as KEY, tokenManager } from "../../utils/tokenManager";
import { isAppDeveloper } from "../../utils/roles";
import { tr } from "../../i18n";

// Компанія, дані якої зараз дивиться розробник (за виданим замовником доступом).
// Чужий запис, що лишився в браузері, замовника чи адміністратора не стосується.
export const developerCompany = () => {
  if (!isAppDeveloper(tokenManager.getUserInfo()?.role)) return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY));
    return stored && new Date(stored.expiresAt) > new Date() ? stored : null;
  } catch {
    return null;
  }
};

// Строк доступу вийшов, поки сторінка відкрита. Без заголовка компанії запит пішов би вже від імені
// розробника (новий бренд став би спільним для всіх), тому зупиняємо його й повертаємося до свого розділу.
export const leaveIfExpired = () => {
  if (!window.localStorage.getItem(KEY) || developerCompany() || !isAppDeveloper(tokenManager.getUserInfo()?.role)) return;
  leaveCompany();
  throw new Error(tr("devaccess.expired"));
};

export const enterCompany = (company) => {
  window.localStorage.setItem(KEY, JSON.stringify(company));
  window.location.assign("/");
};

export const leaveCompany = () => {
  window.localStorage.removeItem(KEY);
  window.location.assign("/");
};
