import { RecordContextProvider, useListContext } from "react-admin";
import { Box, Card, CardContent, Skeleton, Typography } from "@mui/material";

/**
 * Телефон: картки замість таблиці, ширшої за екран. Усі частини — звичайні поля react-admin:
 * запис вони беруть із контексту, як і в колонках.
 */
export const NarrowCards = ({ photo, title, state, children, actions }) => {
  const { data, isPending } = useListContext();
  if (isPending) return <Skeleton variant="rounded" height={240} />;
  return (
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
      {(data ?? []).map((record) => (
        <RecordContextProvider key={record.id} value={record}>
          <Card component="li" variant="outlined">
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                {photo}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component="div" sx={{ fontWeight: 700 }}>{title}</Typography>
                  <Typography component="div" variant="body2" color="text.secondary">{children}</Typography>
                </Box>
                {state}
              </Box>
              {actions && <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 0.5 }}>{actions}</Box>}
            </CardContent>
          </Card>
        </RecordContextProvider>
      ))}
    </Box>
  );
};
