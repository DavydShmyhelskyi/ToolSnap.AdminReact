import { Box, Grow, Typography } from "@mui/material";
import { RecordContextProvider, useListContext, useTranslate } from "react-admin";
import { ListEmpty } from "../ListEmpty";

/**
 * Сітка карток для екрана-списку: бере ті самі записи, що й Datagrid
 * (useListContext), і віддає кожен у RecordContext — тому всередині картки
 * працюють звичайні поля react-admin (StatusChips, ToolHoldingFields тощо).
 * Поява карток — каскадом, по 40 мс на елемент.
 */
export const CardGrid = ({ children, minWidth = 268 }) => {
  const { data, isPending } = useListContext();
  const translate = useTranslate();

  if (isPending) return null;

  if (!data || data.length === 0) {
    return (
      <ListEmpty>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            {translate("toolsnap.cards.empty")}
          </Typography>
        </Box>
      </ListEmpty>
    );
  }

  return (
    <Box
      sx={{
        p: 2,
        display: "grid",
        gap: 2,
        gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`,
      }}
    >
      {data.map((record, index) => (
        <Grow key={record.id} in timeout={260} style={{ transitionDelay: `${Math.min(index, 12) * 40}ms` }}>
          <Box>
            <RecordContextProvider value={record}>{children}</RecordContextProvider>
          </Box>
        </Grow>
      ))}
    </Box>
  );
};

// Один короткий показник у картці: підпис + значення.
export const CardMetric = ({ label, value, color = "text.primary" }) => (
  <Box sx={{ display: "grid", gap: 0.125, minWidth: 0, alignContent: "space-between" }}>
    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.25 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ fontWeight: 700, color, lineHeight: 1.25 }}>
      {value}
    </Typography>
  </Box>
);

// Рядок показників (аналітика в картці).
export const CardMetrics = ({ children, columns = 3 }) => (
  <Box
    sx={{
      mt: 1,
      pt: 1,
      borderTop: 1,
      borderColor: "divider",
      display: "grid",
      gap: 1,
      // За вмістом, а не порівну: «Напрацювання» й «Закріплена» не діляться посеред слова.
      gridTemplateColumns: `repeat(${columns}, auto)`,
    }}
  >
    {children}
  </Box>
);
