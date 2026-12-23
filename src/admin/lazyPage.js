import { lazy } from "react";

/** Екран окремим файлом збірки: page(() => import("…/ToolList"), "ToolList"). */
export const page = (load, name) => lazy(() => load().then((module) => ({ default: module[name] })));

// Після оновлення панелі на хостингу старі файли зникають, і відкрита вкладка не може завантажити новий
// екран. Один раз перезавантажуємо сторінку; якщо не допомогло — помилку покаже сама панель.
const KEY = "toolsnap.reloadedAt";
export const reloadOnStaleBuild = () =>
  window.addEventListener("vite:preloadError", (event) => {
    const last = Number(window.sessionStorage.getItem(KEY));
    if (Date.now() - last < 60_000) return;
    window.sessionStorage.setItem(KEY, String(Date.now()));
    event.preventDefault();
    window.location.reload();
  });
