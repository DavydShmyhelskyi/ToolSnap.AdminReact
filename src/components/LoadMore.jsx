import { useEffect, useRef } from "react";
import { useInfinitePaginationContext, useListContext } from "react-admin";
import { Box, Button, Typography } from "@mui/material";
import { tr } from "../i18n";

// Низ довгого списку: скільки показано, і наступна порція — сама при прокручуванні або кнопкою.
export const LoadMore = ({ shown, total, hasMore, loading, isError, onMore }) => {
  const sentinel = useRef(null);
  const more = useRef(onMore);
  useEffect(() => {
    more.current = onMore;
  });

  useEffect(() => {
    // jsdom і старі браузери спостерігача не мають — там лишається кнопка.
    // Після відмови сама не питає знову й знову: лишається кнопка.
    if (!hasMore || loading || isError || !sentinel.current || typeof IntersectionObserver === "undefined")
      return undefined;
    const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && more.current(), {
      rootMargin: "300px",
    });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, loading, isError, shown]);

  if (total == null) return null;

  return (
    <Box
      ref={sentinel}
      sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap", px: 2, py: 1 }}
    >
      <Typography variant="body2" color="text.secondary" role="status">
        {total === 0 ? tr("list.empty") : tr("list.shown", { shown, total })}
      </Typography>
      {isError && (
        <Typography variant="body2" color="error">
          {tr("dataProvider.ne_vdalosia_zavantazhyty_dani")}
        </Typography>
      )}
      {hasMore && (
        <Button size="small" onClick={onMore} loading={loading}>
          {tr("list.more")}
        </Button>
      )}
    </Box>
  );
};

// Те саме для <InfiniteList> react-admin.
export const InfiniteListFooter = () => {
  const { data, total, error } = useListContext();
  const { hasNextPage, fetchNextPage, isFetchingNextPage } = useInfinitePaginationContext();
  return (
    <LoadMore
      shown={data?.length ?? 0}
      total={total}
      hasMore={hasNextPage}
      loading={isFetchingNextPage}
      isError={Boolean(error)}
      onMore={() => fetchNextPage()}
    />
  );
};
