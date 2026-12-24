import { useCallback, useState } from "react";
import { useNarrowScreen } from "./useNarrowScreen";

const key = (resource) => `toolsnap.view.${resource}`;

export const VIEW_LIST = "list";
export const VIEW_CARDS = "cards";

/**
 * Вигляд екрана-списку (таблиця / картки) із запам'ятовуванням вибору
 * по кожному ресурсу окремо.
 */
export const useViewMode = (resource, fallback = VIEW_LIST) => {
  const [view, setView] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key(resource));
      return stored === VIEW_CARDS || stored === VIEW_LIST ? stored : fallback;
    } catch {
      return fallback;
    }
  });

  const change = useCallback(
    (next) => {
      if (!next) return;
      setView(next);
      try {
        window.localStorage.setItem(key(resource), next);
      } catch {
        // Приватний режим — вибір лишається на цю сесію.
      }
    },
    [resource],
  );

  // На вузькому екрані таблиця не вміщується — показуємо картки (вибір користувача
  // для широкого екрана при цьому не змінюється).
  const narrow = useNarrowScreen();
  return [narrow ? VIEW_CARDS : view, change, narrow];
};
