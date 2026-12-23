import { developerCompany } from "../features/developer/company";
import { showcaseRole } from "../features/showcase/showcase";
import { tokenManager } from "../utils/tokenManager";
import { isAllowedInAdmin, isAppDeveloper, normalizeRole, ROLE_ADMIN } from "../utils/roles";
import { API_URL } from "../config";
import { COMPANY_TREE, flatten } from "./layout/menuTree";
import { errorText, tr } from "../i18n";

// Auto-refresh interval
let autoRefreshInterval = null;

// Сервер відповідає або JSON із полем message, або простим текстом. Тіло
// читається лише раз, тому спершу текст, а вже потім спроба розібрати JSON.
const parseErrorMessage = async (response, fallback) => {
  const text = await response.text().catch(() => "");
  try {
    const data = JSON.parse(text);
    // Відому відмову перекладаємо за кодом: сервер пише її не мовою користувача.
    if (data?.code) return errorText(text);
    return (typeof data === "string" ? data : data?.message) || fallback;
  } catch {
    return text || fallback;
  }
};

const authProvider = {
  // Handle login
  //   { login, password }       — вхід паролем (сервер може його вимкнути);
  //   { requestId, secret }     — вхід за кодом, підтвердженим у застосунку.
  login: async ({ login, password, requestId, secret }) => {
    try {
      const byCode = Boolean(requestId);
      await tokenManager.finishLogout();
      const response = await fetch(
        `${API_URL}/auth/${byCode ? "admin-login/complete" : "login"}`,
        {
          method: "POST",
          // Щоб браузер прийняв cookie з токеном оновлення.
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            byCode ? { requestId, secret } : { login, password, client: "admin" }
          ),
        }
      );

      // Код ще не підтвердили: це не помилка, сторінка спитає знову.
      if (response.status === 202) {
        throw Object.assign(new Error(tr("authProvider.ochikuiemo_pidtverdzhennia")), { pending: true });
      }

      if (!response.ok) {
        const message = await parseErrorMessage(response, tr("SignIn.ne_vdalosia_uviity"));
        throw new Error(message);
      }

      const data = await response.json();

      // З тимчасовим паролем панель не відкривається: спершу сторінка входу
      // попросить новий. Токен лишається тільки в памʼяті на цей крок.
      if (data.mustChangePassword) {
        throw Object.assign(new Error(tr("authProvider.zadaite_novyi_parol")), {
          mustChangePassword: { userId: data.id, accessToken: data.accessToken },
        });
      }

      // Store tokens before profile validation
      tokenManager.setAccessToken(data.accessToken);

      // Validate user role via profile endpoint
      const profileResponse = await fetch(`${API_URL}/auth/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${data.accessToken}`,
        },
      });

      if (!profileResponse.ok) {
        tokenManager.clearTokens();
        throw new Error(tr("authProvider.nemaie_dostupu_do_paneli"));
      }

      const profile = await profileResponse.json();

      // Панель лише для замовника й адміністратора; що саме вони бачать —
      // вирішують utils/roles.js + Menu.
      if (!isAllowedInAdmin(profile.role)) {
        tokenManager.clearTokens();
        throw new Error(tr("authProvider.nemaie_dostupu_do_paneli"));
      }

      // Store user info
      tokenManager.setUserInfo({
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: profile.role ?? data.role,
        isActive: data.isActive,
        emailConfirmed: data.emailConfirmed,
      });

      // Start automatic token refresh
      if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
      }
      autoRefreshInterval = tokenManager.startAutoRefresh();

      return Promise.resolve();
    } catch (error) {
      // «Ще не підтвердили» — не помилка входу: токени не чіпаємо.
      if (error.pending) return Promise.reject(error);
      tokenManager.clearTokens();
      if (error.mustChangePassword) return Promise.reject(error);
      // «Failed to fetch» людині нічого не каже.
      if (error instanceof TypeError) return Promise.reject(Object.assign(new Error(tr("tokenManager.server_nedostupnyi")), { networkError: true }));
      return Promise.reject(new Error(error.message || tr("authProvider.nevirnyi_lohin_abo_parol")));
    }
  },

  // Handle logout
  logout: async () => {
    try {
      // Stop auto-refresh
      if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
      }

      // Revoke refresh token on server
      await tokenManager.revokeToken();
      
      return Promise.resolve();
    } catch (error) {
      console.error("Logout error:", error);
      tokenManager.clearTokens();
      return Promise.resolve();
    }
  },

  // Check if user is authenticated
  checkAuth: async () => {
    // Ще не входили: просто показуємо вхід, без червоного «Увійдіть, щоб продовжити».
    if (!tokenManager.getAccessToken() && !tokenManager.getUserInfo()) {
      return Promise.reject({ message: false });
    }

    try {
      await tokenManager.ensureAccessToken();
      // Try to refresh token if it's expiring soon
      if (tokenManager.shouldRefreshToken()) {
        await tokenManager.refreshAccessToken();
      }

      // Validate with profile endpoint
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenManager.getAccessToken()}`,
        },
      });

      // Сервер або проксі перед ним тимчасово не відповідає: сесія при цьому жива.
      if (response.status >= 500 || response.status === 429) return Promise.resolve();

      if (!response.ok) {
        // Try to refresh token on 401
        if (response.status === 401) {
          await tokenManager.refreshAccessToken();
          
          // Retry with new token
          const retryResponse = await fetch(`${API_URL}/auth/profile`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${tokenManager.getAccessToken()}`,
            },
          });

          if (retryResponse.status >= 500 || retryResponse.status === 429) return Promise.resolve();
          if (!retryResponse.ok) {
            throw new Error("Unauthorized");
          }

          const retryProfile = await retryResponse.json();

          if (!isAllowedInAdmin(retryProfile.role)) {
            throw new Error(tr("authProvider.nemaie_dostupu_do_paneli"));
          }

          return Promise.resolve();
        }

        throw new Error("Unauthorized");
      }

      const profile = await response.json();

      if (!isAllowedInAdmin(profile.role)) {
        throw new Error(tr("authProvider.nemaie_dostupu_do_paneli"));
      }

      // Сесію відновлено після перезаходу — знову вмикаємо автооновлення
      // токена, інакше воно працювало б лише до кінця сеансу входу.
      if (!autoRefreshInterval) {
        autoRefreshInterval = tokenManager.startAutoRefresh();
      }

      return Promise.resolve();
    } catch (error) {
      // fetch кидає TypeError, коли сервер недоступний. Відхилити checkAuth
      // тут не можна: react-admin у відповідь викликає logout(), а той
      // відкликає й стирає токени — недоступний API означав би вихід із
      // сесії назавжди. Тому вважаємо сесію живою: списки покажуть помилку
      // завантаження, а після повернення звʼязку все запрацює далі.
      const isNetworkError = Boolean(error?.networkError) || error instanceof TypeError;

      if (isNetworkError) {
        return Promise.resolve();
      }

      tokenManager.clearTokens();

      if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
      }
      return Promise.reject();
    }
  },

  // Handle API errors (401, 403, etc.)
  checkError: async (error) => {
    const status = error.status;
    
    if (status === 401) {
      // Try to refresh token
      try {
        await tokenManager.refreshAccessToken();
        // Token refreshed successfully, retry the request
        return Promise.resolve();
      } catch (refusal) {
        // Немає зв'язку чи сервер перезапускається: виходити не треба, досить повідомлення про помилку.
        if (refusal?.networkError) return Promise.resolve();
        // Refresh failed, logout
        tokenManager.clearTokens();
        if (autoRefreshInterval) {
          clearInterval(autoRefreshInterval);
          autoRefreshInterval = null;
        }
        return Promise.reject();
      }
    }
    
    // 403 — немає права на цю дію, а не кінець сесії: сторінка покаже відмову.
    return Promise.resolve();
  },

  // Get current user identity
  getIdentity: () => {
    const user = tokenManager.getUserInfo();
    if (!user) {
      return Promise.reject();
    }
    return Promise.resolve(user);
  },

  // Нормалізована роль для usePermissions(): owner | admin | worker.
  // Для неавторизованого повертаємо null, а НЕ reject: <Admin> з
  // function-as-child чекає на ці права, і reject лишає екран «Loading»
  // замість сторінки входу.
  getPermissions: () => {
    const user = tokenManager.getUserInfo();
    if (!user) return Promise.resolve(null);
    const role = normalizeRole(user.role);
    // Під час показу меню й права — вигаданої людини; після виходу — знову розробника.
    if (showcaseRole()) return Promise.resolve(showcaseRole());
    // Розробник у вибраній компанії бачить панель як адміністратор; зайве відсікають меню й сервер.
    return Promise.resolve(isAppDeveloper(role) && developerCompany() ? ROLE_ADMIN : role);
  },
};

// Розробник у чужій компанії з правом лише «перегляд»: react-admin сам ховає створення, правку й видалення.
authProvider.canAccess = async ({ resource, action }) => {
  const company = developerCompany();
  if (!company || ["list", "show"].includes(action)) return true;
  const access = flatten(COMPANY_TREE).find((node) => node.to === `/${resource.split("/")[0]}`)?.access;
  return !access || company.permissions[access] === "edit";
};

export default authProvider;