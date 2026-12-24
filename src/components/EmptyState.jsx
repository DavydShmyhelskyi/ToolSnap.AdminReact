import { Box, Typography } from "@mui/material";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";

/** Порожня сторінка: піктограма, що саме порожнє, чому або що робити далі. */
export const EmptyState = ({ icon = InboxRoundedIcon, title, hint, action }) => {
  const Icon = icon;
  return (
    <Box sx={{ py: 6, px: 2, display: "grid", justifyItems: "center", textAlign: "center", gap: 1 }}>
      <Box
        aria-hidden
        sx={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: "action.hover",
          color: "text.secondary",
        }}
      >
        <Icon sx={{ fontSize: 36 }} />
      </Box>
      <Typography component="p" variant="subtitle1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {hint && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460 }}>
          {hint}
        </Typography>
      )}
      {action && <Box sx={{ mt: 1 }}>{action}</Box>}
    </Box>
  );
};
