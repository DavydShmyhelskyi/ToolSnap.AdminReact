import { useEffect, useState } from "react";
import { Alert, Slide, Snackbar } from "@mui/material";

/**
 * Пояснювальне повідомлення у вигляді ненав'язливого сповіщення: спливає
 * праворуч унизу й саме зникає. Раніше це був банер над таблицею — він
 * зсував вміст і перетягував увагу на себе.
 */
export const AutoHideAlert = ({ children, severity = "info", timeout = 8000 }) => {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), timeout);
    return () => clearTimeout(timer);
  }, [timeout]);

  return (
    <Snackbar
      open={open}
      onClose={() => setOpen(false)}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      slots={{ transition: Slide }}
      slotProps={{ transition: { direction: "left" } }}
      sx={{ maxWidth: 420 }}
    >
      <Alert
        severity={severity}
        variant="outlined"
        onClose={() => setOpen(false)}
        sx={{ bgcolor: "background.paper", boxShadow: 6 }}
      >
        {children}
      </Alert>
    </Snackbar>
  );
};
