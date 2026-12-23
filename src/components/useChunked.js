import { useInfiniteQuery } from "@tanstack/react-query";
import { useDataProvider } from "react-admin";

export const CHUNK = 50;

// Список порціями для власних сторінок (не <List> react-admin): повертає все, що треба LoadMore.
export const useChunked = (key, path, params) => {
  const dataProvider = useDataProvider();
  const query = useInfiniteQuery({
    queryKey: [key, "chunks", params],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => dataProvider.getChunk(path, params, pageParam, CHUNK),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.rows.length, 0);
      return last.rows.length > 0 && loaded < last.total ? loaded : undefined;
    },
  });

  const pages = query.data?.pages ?? [];
  const rows = pages.flatMap((page) => page.rows);
  return {
    rows,
    shown: rows.length,
    total: pages.at(-1)?.total,
    hasMore: Boolean(query.hasNextPage),
    loading: query.isFetching,
    onMore: () => query.fetchNextPage(),
    refetch: query.refetch,
    error: query.error,
    isError: query.isError,
  };
};
