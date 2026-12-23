import { DEVELOPER_COMPANY_KEY as KEY, tokenManager } from "../../utils/tokenManager";
import { isAppDeveloper } from "../../utils/roles";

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

export const enterCompany = (company) => {
  window.localStorage.setItem(KEY, JSON.stringify(company));
  window.location.assign("/");
};

export const leaveCompany = () => {
  window.localStorage.removeItem(KEY);
  window.location.assign("/");
};
