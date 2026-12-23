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
