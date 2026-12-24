import { Alert, Box, Button, CircularProgress } from "@mui/material";
import { tr } from "../i18n";

/**
 * Поки дані йдуть — індикатор, а коли не прийшли — помилка з кнопкою «Спробувати ще раз». Порожньо, коли все
 * гаразд. Запит, що не вдався, не має виглядати як «нічого немає».
 */
export const QueryState = ({ query, sx }) => {
  if (query.isPending && query.fetchStatus !== "idle")
    return (
      <Box sx={{ p: 2, ...sx }}>
        <CircularProgress size={28} aria-label={tr("ModuleGate.loading")} />
      </Box>
    );
  if (!query.isError) return null;
  return (
    <Alert
      severity="error"
      sx={sx}
      action={
        query.refetch && (
          <Button color="inherit" size="small" onClick={() => query.refetch()}>
            {tr("common.retry")}
          </Button>
        )
      }
    >
      {query.error?.message || tr("dataProvider.ne_vdalosia_zavantazhyty_dani")}
    </Alert>
  );
};
