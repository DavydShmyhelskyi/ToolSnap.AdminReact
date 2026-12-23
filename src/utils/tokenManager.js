import { API_URL } from "../config";
import { tr } from "../i18n";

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

    refreshPromise = (async () => {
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
          if (response.status >= 400 && response.status < 500 && response.status !== 429) {
            tokenManager.clearTokens();
          }

          throw new Error(message);
        }

        const data = await response.json();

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

        return data.accessToken;
      } finally {
        // Clear the promise lock
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },

  // Revoke refresh token (logout)
  revokeToken: async () => {
    try {
      // Сервер закриває сесію з cookie й прибирає саму cookie.
      await fetch(`${API_URL}/auth/revoke`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    } catch (error) {
      console.warn("Failed to revoke token:", error);
    } finally {
      tokenManager.clearTokens();
    }
  },

  // Check if token needs refresh (decode JWT and check expiration)
  shouldRefreshToken: () => {
    const token = tokenManager.getAccessToken();
    if (!token) return false;

    try {
      // Decode JWT payload (base64)
      const payload = JSON.parse(atob(token.split('.')[1]));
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
          console.log("Token auto-refreshed");
        } catch (error) {
          console.error("Auto-refresh failed:", error);
          clearInterval(intervalId);
        }
      }
    }, 60 * 1000); // Check every minute

    return intervalId;
  },
};
