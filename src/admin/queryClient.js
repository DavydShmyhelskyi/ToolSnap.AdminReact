import { QueryClient } from "@tanstack/react-query";
import { DICTIONARY_SECTIONS } from "./layout/menuTree";

const FRESH_MS = 5 * 60_000;

/**
 * Довідники змінюються рідко, а потрібні майже кожній сторінці: п'ять хвилин беремо їх із пам'яті.
 * Власні зміни видно одразу (react-admin сам позначає список застарілим), кнопка «Оновити» теж діє.
 * Видачі, стани, люди й усе інше читаються щоразу.
 */
export const createQueryClient = () => {
  const client = new QueryClient();
  const dictionaries = DICTIONARY_SECTIONS.flatMap(([, items]) => items.map((item) => item.to.slice(1)));
  for (const resource of [...dictionaries, "tool-subtypes", "location-types", "roles"])
    client.setQueryDefaults([resource], { staleTime: FRESH_MS });
  return client;
};
