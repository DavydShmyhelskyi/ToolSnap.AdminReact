// Режим презентації: панель показує окрему компанію з прикладами. Сесія лишається справжньою —
// до запитів лише додається заголовок із вигаданою людиною, від імені якої йде показ.
// sessionStorage навмисно: у новій вкладці та після закриття браузера завжди справжні дані.
export const SHOWCASE_KEY = "toolsnap.showcase";

export const showcaseUser = () => {
  try {
    return JSON.parse(window.sessionStorage.getItem(SHOWCASE_KEY));
  } catch {
    return null;
  }
};

export const showcaseHeaders = () => {
  const user = showcaseUser();
  return user ? { "X-Showcase-User": user.id } : {};
};

// Перезавантаження прибирає з пам'яті записи попередньої компанії: змішатися вони не можуть.
const restart = () => window.location.assign("/");

export const enterShowcase = ({ users }) => {
  const owner = users.find((u) => u.role === "owner") ?? users[0];
  window.sessionStorage.setItem(SHOWCASE_KEY, JSON.stringify({ id: owner.id, name: owner.fullName }));
  restart();
};

export const leaveShowcase = () => {
  window.sessionStorage.removeItem(SHOWCASE_KEY);
  restart();
};

/** Презентацію скинули чи вимкнули деінде: сервер каже про це, і панель вертається до справжніх даних. */
export const leaveIfEnded = async (response) => {
  if (response.status !== 409 || !showcaseUser()) return;
  const body = await response.clone().json().catch(() => null);
  if (body?.code === "showcase_ended") leaveShowcase();
};
