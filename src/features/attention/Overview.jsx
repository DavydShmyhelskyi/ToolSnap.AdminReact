import { Link } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Chip, Typography } from "@mui/material";
import { useAttention } from "./useAttention";
import { tr } from "../../i18n";

// Рядок вгорі «Огляду»: усе, що чекає на людину, з переходом у розділ.
export const AttentionRow = () => {
  const { allowed, items, counts } = useAttention();
  if (!allowed) return null;

  const pages = Object.keys(counts);

  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {tr("overview.needs_attention")}
      </Typography>
      {pages.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {tr("overview.nothing")}
        </Typography>
      )}
      {pages.map((path) => (
        <Link key={path} to={path} sx={{ textDecoration: "none" }}>
          <Chip
            color="warning"
            clickable
            label={`${items.find((i) => i.path === path).title}: ${counts[path]}`}
          />
        </Link>
      ))}
    </Box>
  );
};

export const useModuleSummary = (dataProvider, key, path, enabled) =>
  useQuery({
    queryKey: ["dashboard", key],
    queryFn: async () => {
      const data = await dataProvider.getResource(path);
      return Array.isArray(data) ? data : [];
    },
    enabled,
  });
