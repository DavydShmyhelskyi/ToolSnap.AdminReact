import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ThemeSettingsProvider } from "./theme/ThemeSettings";
// Шрифт входить у збірку: без запитів до Google Fonts (приватність, робота без доступу до них).
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "./index.css";
import { refreshDictionary } from "./i18n";
import { API_URL } from "./config";
import { reloadOnStaleBuild } from "./admin/lazyPage";
import { tokenManager } from "./utils/tokenManager";

reloadOnStaleBuild();
refreshDictionary(API_URL);
tokenManager.finishLogout();
window.addEventListener("online", tokenManager.finishLogout);
// Токен просимо, не чекаючи першого екрана: він потрібен кожному запиту.
tokenManager.ensureAccessToken().catch(() => {});

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeSettingsProvider>
    <App />
  </ThemeSettingsProvider>,
);
