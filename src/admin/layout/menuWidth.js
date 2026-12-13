// Ширина бічного меню: запам'ятовується в цьому браузері окремо для кожного користувача.
export const MENU_MIN = 200;
export const MENU_MAX = 360;
export const MENU_DEFAULT = 240;

const key = (userId) => `toolsnap.menuWidth.${userId ?? ""}`;

export const clampWidth = (value) => Math.round(Math.min(MENU_MAX, Math.max(MENU_MIN, value)));

export const readWidth = (userId) => {
  try {
    const stored = Number(window.localStorage.getItem(key(userId)));
    return stored ? clampWidth(stored) : MENU_DEFAULT;
  } catch {
    return MENU_DEFAULT;
  }
};

export const saveWidth = (userId, width) => {
  try {
    if (width === MENU_DEFAULT) window.localStorage.removeItem(key(userId));
    else window.localStorage.setItem(key(userId), String(width));
  } catch {
    // Приватний режим — ширина живе до перезавантаження.
  }
};
