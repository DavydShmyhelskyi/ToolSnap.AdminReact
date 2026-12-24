import { MutationCache, QueryClient } from "@tanstack/react-query";
import { DICTIONARY_SECTIONS } from "./layout/menuTree";

const FRESH_MS = 5 * 60_000;
const DICTIONARIES = new Set([
  ...DICTIONARY_SECTIONS.flatMap(([, items]) => items.map((item) => item.to.slice(1))),
  "tool-subtypes",
  "location-types",
  "roles",
]);

/**
 * Довідники змінюються рідко, а потрібні майже кожній сторінці: п'ять хвилин списки беремо з пам'яті, а після
 * власної зміни читаємо знову. Запис для форми (getOne) завжди свіжий: у списках назви вже перекладені й
 * причепурені, і форма зберегла б саме таку. Видачі, стани, люди й усе інше читаються щоразу.
 */
export const createQueryClient = () => {
  const client = new QueryClient({
    // Відмову за правами чи «не знайдено» (4xx) показуємо одразу; збій сервера пробуємо ще двічі.
    defaultOptions: {
      queries: {
        retry: (count, error) => count < 2 && !(error?.httpStatus >= 400 && error.httpStatus < 500),
      },
    },
    mutationCache: new MutationCache({
      onSuccess: (_data, variables, _context, mutation) => {
        const resource = mutation.options.mutationKey?.[0] ?? variables?.resource;
        if (DICTIONARIES.has(resource)) client.invalidateQueries({ queryKey: [resource] });
      },
    }),
  });
  for (const resource of DICTIONARIES)
    for (const method of ["getList", "getMany"])
      client.setQueryDefaults([resource, method], { staleTime: FRESH_MS });
  return client;
};
