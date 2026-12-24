import { Link } from "react-admin";
import { Box, Typography } from "@mui/material";
import { seriesColor } from "./palette";

/** Горизонтальні смуги з підписом і числом на кінці: рядок читається без осі. */
export const BarList = ({ rows, format = String }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.5 }}>
      {rows.map((row) => (
        <Box component="li" key={row.label}>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 0.5 }}>
            <Typography variant="body2" noWrap>
              {row.to ? (
                <Link to={row.to} color="inherit">
                  {row.label}
                </Link>
              ) : (
                row.label
              )}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
              {format(row.value)}
            </Typography>
          </Box>
          <Box aria-hidden sx={{ height: 10, borderRadius: "0 4px 4px 0", bgcolor: "action.hover" }}>
            <Box
              sx={(theme) => ({
                width: `${(row.value / max) * 100}%`,
                minWidth: row.value > 0 ? 4 : 0,
                height: "100%",
                borderRadius: "0 4px 4px 0",
                bgcolor: seriesColor(theme, "takes"),
              })}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
};
