import { useQuery } from "@tanstack/react-query";

export const useModuleSummary = (dataProvider, key, path, enabled) =>
  useQuery({
    queryKey: ["dashboard", key],
    queryFn: async () => {
      const data = await dataProvider.getResource(path);
      return Array.isArray(data) ? data : [];
    },
    enabled,
  });
