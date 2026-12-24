import { Box, Tooltip, Typography } from "@mui/material";
import { niceMax, seriesColor } from "./palette";

const HEIGHT = 180;

/**
 * Стовпчики за часом. data: [{ label, tick, values: { [key]: number } }], series: [{ key, label }].
 * Підказка на групу показує всі ряди одразу; те саме — з клавіатури.
 */
export const ColumnChart = ({ data, series, format = String, axis = format }) => {
  const max = niceMax(Math.max(...data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0))));
  const ticks = [1, 0.5, 0].map((part) => max * part);
  // Підписів під віссю не більше шести, щоб не налазили один на одного.
  const every = Math.ceil(data.length / 6);

  return (
    <Box>
      {series.length > 1 && (
        <Box sx={{ display: "flex", gap: 2, mb: 1.5, flexWrap: "wrap" }}>
          {series.map((s) => (
            <Box key={s.key} sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <Box
                aria-hidden
                sx={(theme) => ({
                  width: 12,
                  height: 12,
                  borderRadius: "3px",
                  bgcolor: seriesColor(theme, s.key),
                })}
              />
              <Typography variant="body2" color="text.secondary">
                {s.label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
      <Box sx={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 1 }}>
        <Box aria-hidden sx={{ position: "relative", height: HEIGHT, minWidth: 28 }}>
          {ticks.map((t, i) => (
            <Typography
              key={i}
              variant="caption"
              color="text.secondary"
              sx={{
                position: "absolute",
                right: 0,
                top: `${i * 50}%`,
                transform: "translateY(-50%)",
                whiteSpace: "nowrap",
              }}
            >
              {Number.isInteger(t) || t > 10 ? axis(t) : ""}
            </Typography>
          ))}
          {/* Невидимий підпис задає колонці ширину найдовшого числа. */}
          <Typography variant="caption" sx={{ visibility: "hidden", whiteSpace: "nowrap" }}>
            {axis(max)}
          </Typography>
        </Box>
        <Box sx={{ position: "relative", height: HEIGHT }}>
          {ticks.map((_, i) => (
            <Box
              key={i}
              aria-hidden
              sx={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${i * 50}%`,
                borderTop: 1,
                borderColor: "divider",
              }}
            />
          ))}
          <Box role="list" sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "stretch" }}>
            {data.map((d) => (
              <Tooltip
                key={d.label}
                arrow
                title={
                  <Box>
                    <Typography variant="caption" component="div">
                      {d.label}
                    </Typography>
                    {series.map((s) => (
                      <Typography key={s.key} variant="body2" component="div">
                        <b>{format(d.values[s.key] ?? 0)}</b> {series.length > 1 && s.label.toLowerCase()}
                      </Typography>
                    ))}
                  </Box>
                }
              >
                <Box
                  role="listitem"
                  tabIndex={0}
                  aria-label={`${d.label}: ${series.map((s) => `${s.label} ${format(d.values[s.key] ?? 0)}`).join(", ")}`}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "center",
                    gap: "2px",
                    px: "2px",
                    borderRadius: 1,
                    "&:hover, &:focus-visible": { bgcolor: "action.hover" },
                  }}
                >
                  {series.map((s) => (
                    <Box
                      key={s.key}
                      sx={(theme) => ({
                        flex: "0 1 22px",
                        height: `${((d.values[s.key] ?? 0) / max) * 100}%`,
                        minHeight: d.values[s.key] > 0 ? 3 : 0,
                        borderRadius: "4px 4px 0 0",
                        bgcolor: seriesColor(theme, s.key),
                        transition: "height 420ms ease",
                        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                      })}
                    />
                  ))}
                </Box>
              </Tooltip>
            ))}
          </Box>
        </Box>
        <span />
        <Box aria-hidden sx={{ display: "flex", mt: 0.75 }}>
          {data.map((d, i) => (
            <Box key={d.label} sx={{ flex: 1, minWidth: 0, display: "flex", justifyContent: "center" }}>
              {i % every === 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                  {d.tick}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
