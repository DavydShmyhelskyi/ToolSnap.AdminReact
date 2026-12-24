import { useState } from "react";
import { RecordContextProvider, useListContext } from "react-admin";
import { Box, Button, Card, CardContent, Collapse, Skeleton, Typography } from "@mui/material";
import { ListEmpty } from "./ListEmpty";
import { tr } from "../i18n";

// Те, що в таблиці ховає розгорнутий рядок: без цього на телефоні до подробиць не дістатися.
const Details = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" aria-expanded={open} onClick={() => setOpen(!open)}>
        {tr("columns.details")}
      </Button>
      <Collapse in={open} unmountOnExit sx={{ flexBasis: "100%", order: 1 }}>
        {children}
      </Collapse>
    </>
  );
};

/**
 * Телефон: картки замість таблиці, ширшої за екран. Усі частини — звичайні поля react-admin:
 * запис вони беруть із контексту, як і в колонках.
 */
export const NarrowCards = ({ photo, title, state, children, actions, details }) => {
  const { data, isPending } = useListContext();
  if (isPending) return <Skeleton variant="rounded" height={240} />;
  if (!data?.length) return <ListEmpty />;
  return (
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
      {data.map((record) => (
        <RecordContextProvider key={record.id} value={record}>
          <Card component="li" variant="outlined">
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                {photo}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component="div" sx={{ fontWeight: 700 }}>
                    {title}
                  </Typography>
                  <Typography component="div" variant="body2" color="text.secondary">
                    {children}
                  </Typography>
                </Box>
                {state}
              </Box>
              {(actions || details) && (
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    mt: 0.5,
                  }}
                >
                  {details && <Details>{details}</Details>}
                  {actions}
                </Box>
              )}
            </CardContent>
          </Card>
        </RecordContextProvider>
      ))}
    </Box>
  );
};
