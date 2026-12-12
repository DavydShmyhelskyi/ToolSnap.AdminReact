import { useSyncExternalStore } from "react";

// Поточний час як зовнішнє джерело: Date.now() у рендері порушує правило
// чистоти react-hooks, а setState в ефекті — правило set-state-in-effect.
// useSyncExternalStore — штатний спосіб читати мінливе значення ззовні.
const subscribe = (onStoreChange) => {
  const id = setInterval(onStoreChange, 60_000);
  return () => clearInterval(id);
};

// Округлення до хвилини робить знімок стабільним між рендерами.
const getSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000;

/**
 * Поточний час (з точністю до хвилини) для підписів «скільки прострочено»
 * та оцінки зносу. Оновлюється сам раз на хвилину.
 */
export const useNow = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
