import { API_URL } from "../config";
import { tr } from "../i18n";
import { normalizeRole } from "./roles";

// Токен доступу живе лише в пам'яті вкладки: зі сховища браузера його міг би прочитати будь-який
// чужий скрипт на сторінці. Після перезавантаження новий дає сервер за httpOnly-cookie.
let accessToken = null;
// Колишні місця токенів: прибираємо те, що лишилось у браузері.
localStorage.removeItem("auth_token");
localStorage.removeItem("refresh_token");
const USER_INFO_KEY = "user_info";
// Компанія, у яку зайшов розробник (features/developer/company.js): діє лише в межах його сесії.
export const DEVELOPER_COMPANY_KEY = "toolsnap.developerCompany";
// Вигадана людина, від імені якої йде показ (features/showcase/showcase.js).
export const SHOWCASE_KEY = "toolsnap.showcase";

// Чия це вкладка. Сховище й cookie спільні для всіх вкладок, тож в іншій могла ввійти інша людина.
let tabUserId = null;
// З якою роллю намальовано меню цієї вкладки.
let tabRole = null;

// Вихід, про який сервер ще не знає (не було зв'язку): його сесію треба закрити, щойно зв'язок з'явиться.
const PENDING_LOGOUT_KEY = "toolsnap.pendingLogout";
// Адреси об'єктів і їхні координати (utils/geocoder.js): не для наступного користувача цього браузера.
export const GEOCODE_KEY = "toolsnap.geocode.v1";

// Оновлення по черзі для всіх вкладок: сервер пам'ятає лише один попередній токен, і три вкладки, що
// прокинулися разом, закрили б одна одній сесію.
const inTurn = (work) =>
  globalThis.navigator?.locks ? navigator.locks.request("toolsnap-refresh", work) : work();

let finishing = null;
const revoke = async () => {
  // Сервер закриває сесію з cookie й прибирає саму cookie.
  const response = await fetch(`${API_URL}/auth/revoke`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (response.status >= 500) throw new Error(`revoke ${response.status}`);
  localStorage.removeItem(PENDING_LOGOUT_KEY);
};

// Refresh lock to prevent multiple simultaneous refresh requests
let refreshPromise = null;

// Сервер відповідає або JSON із полем message, або простим текстом. Тіло
// читається лише раз, тому спершу текст, а вже потім спроба розібрати JSON.
const parseErrorMessage = async (response, fallback) => {
  const text = await response.text().catch(() => "");
  try {
    const data = JSON.parse(text);
    return (typeof data === "string" ? data : data?.message) || fallback;
  } catch {
    return text || fallback;
  }
};

export const tokenManager = {
  // Токен оновлення панелі живе лише в httpOnly cookie, яку ставить сервер.
  setAccessToken: (token) => {
    accessToken = token;
  },

  // Get access token
  getAccessToken: () => accessToken,

  // Токен, а якщо сторінку щойно перезавантажили — новий із cookie. null — ще не входили.
  ensureAccessToken: async () => {
    if (accessToken) return accessToken;
    if (!localStorage.getItem(USER_INFO_KEY)) return null;
    return tokenManager.refreshAccessToken();
  },

  // Store user info
  setUserInfo: (userInfo) => {
    tabUserId = userInfo.id ?? tabUserId;
    tabRole = userInfo.role ?? tabRole;
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
  },

  // Get user info
  getUserInfo: () => {
    const userInfo = localStorage.getItem(USER_INFO_KEY);
    if (!userInfo) return null;
    try {
      return JSON.parse(userInfo);
    } catch {
      return null;
    }
  },

  // Clear all tokens
  clearTokens: () => {
    accessToken = null;
    tabUserId = null;
    tabRole = null;
    localStorage.removeItem(GEOCODE_KEY);
    localStorage.removeItem(USER_INFO_KEY);
    localStorage.removeItem(DEVELOPER_COMPANY_KEY);
    // Режим презентації діє лише в межах сесії того, хто його ввімкнув.
    sessionStorage.removeItem(SHOWCASE_KEY);
    refreshPromise = null;
  },

  // Refresh access token
  refreshAccessToken: async () => {
    // If already refreshing, return the same promise
    if (refreshPromise) {
      return refreshPromise;
    }

    // Щойно відкрита сторінка малює меню за роллю зі сховища.
    tabRole ??= tokenManager.getUserInfo()?.role ?? null;
    refreshPromise = inTurn(async () => {
      try {
        let response;
        try {
          response = await fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: "{}",
          });
        } catch {
          // Сервер недоступний (перезапуск API, немає мережі). Це не означає,
          // що сесія недійсна, — токени лишаємо, спроба повториться пізніше.
          throw Object.assign(new Error(tr("tokenManager.server_nedostupnyi")), { networkError: true });
        }

        if (!response.ok) {
          const message = await parseErrorMessage(response, "Failed to refresh token");

          // Лише явна відмова сервера (4xx) означає, що refresh-токен
          // недійсний. На 5xx сесію зберігаємо.
          // 429 — це лише обмеження частоти, сесія при цьому жива.
          const refused = response.status >= 400 && response.status < 500 && response.status !== 429;
          if (refused) tokenManager.clearTokens();

          throw Object.assign(new Error(message), { networkError: !refused });
        }

        const data = await response.json();

        if (tabUserId && data.id && data.id !== tabUserId) {
          // На екрані ще дані попередньої людини: її дію від імені нової не повторюємо.
          window.location.reload();
          throw Object.assign(new Error(tr("tokenManager.other_user")), { networkError: true });
        }

        // Роль змінили: сервер відкликав старий токен, а меню на екрані ще попередньої ролі.
        // Порівнюємо з роллю цієї вкладки: у сховищі її міг уже оновити сусідній.
        const roleChanged =
          Boolean(tabRole && data.role) && normalizeRole(tabRole) !== normalizeRole(data.role);

        // Store new tokens
        tokenManager.setAccessToken(data.accessToken);
        tokenManager.setUserInfo({
          id: data.id,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
          isActive: data.isActive,
          emailConfirmed: data.emailConfirmed,
        });

        if (roleChanged) {
          window.location.assign("/");
          throw Object.assign(new Error(tr("tokenManager.role_changed")), { networkError: true });
        }
        return data.accessToken;
      } finally {
        // Clear the promise lock
        refreshPromise = null;
      }
    });

    return refreshPromise;
  },

  // Revoke refresh token (logout)
  revokeToken: async () => {
    try {
      await revoke();
    } catch (error) {
      console.warn("Failed to revoke token:", error);
      localStorage.setItem(PENDING_LOGOUT_KEY, "1");
    } finally {
      tokenManager.clearTokens();
    }
  },

  // Довести до кінця вихід, який не дійшов до сервера: під час запуску, коли з'явився зв'язок і перед новим
  // входом (відповідь забирає cookie, тож після входу вона забрала б уже нову сесію).
  finishLogout: () => {
    if (!localStorage.getItem(PENDING_LOGOUT_KEY)) return Promise.resolve();
    if (localStorage.getItem(USER_INFO_KEY)) {
      localStorage.removeItem(PENDING_LOGOUT_KEY);
      return Promise.resolve();
    }
    finishing ??= revoke()
      .catch(() => {})
      .finally(() => {
        finishing = null;
      });
    return finishing;
  },

  // Check if token needs refresh (decode JWT and check expiration)
  shouldRefreshToken: () => {
    const token = tokenManager.getAccessToken();
    if (!token) return false;

    try {
      // Decode JWT payload (base64)
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp * 1000; // Convert to milliseconds
      const now = Date.now();

      // Refresh if token expires in less than 5 minutes
      return exp - now < 5 * 60 * 1000;
    } catch {
      return false;
    }
  },

  // Start automatic token refresh
  startAutoRefresh: () => {
    // Check every minute if token needs refresh
    const intervalId = setInterval(async () => {
      if (tokenManager.shouldRefreshToken()) {
        try {
          await tokenManager.refreshAccessToken();
        } catch (error) {
          // Таймер лишається: наступна хвилина — наступна спроба.
          console.warn("Auto-refresh failed:", error);
        }
      }
    }, 60 * 1000); // Check every minute

    return intervalId;
  },
};
