// Розгорнуті гілки меню: запам'ятовуються в цьому браузері окремо для кожного користувача.
const SHARED = "toolsnap.menu";
const key = (userId) => (userId ? `${SHARED}.${userId}` : SHARED);

export const readOpen = (userId) => {
  try {
    // Раніше стан був один на всіх: беремо його, доки людина не має власного.
    const stored = window.localStorage.getItem(key(userId)) ?? window.localStorage.getItem(SHARED);
    return new Set(JSON.parse(stored) ?? []);
  } catch {
    return new Set();
  }
};

export const saveOpen = (userId, open) => {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify([...open]));
  } catch {
    // Приватний режим — стан живе лише до перезавантаження.
  }
};
