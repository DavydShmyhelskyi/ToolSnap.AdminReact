import { Title, usePermissions } from "react-admin";
import { Link } from "react-router-dom";
import { Button, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import { MODULE_INFO, useModules } from "./useModules";
import { isOwner } from "../../utils/roles";
import { tr } from "../../i18n";

// Сторінка додаткового модуля за прямим посиланням: сервер для вимкненого модуля відповідає
// відмовою, тож замість безкінечного завантаження пояснюємо, що сталося.
export const ModuleGate = ({ module, children }) => {
  const { permissions } = usePermissions();
  const { isEnabled, query } = useModules();

  if (query.isLoading) return <CircularProgress sx={{ m: 3 }} aria-label={tr("ModuleGate.loading")} />;
  // Список модулів не прийшов: не вгадуємо, сторінка сама покаже помилку.
  if (query.error || isEnabled(module)) return children;

  const title = MODULE_INFO[module].title;
  return (
    <Paper sx={{ m: 2, p: 3, maxWidth: 640 }}>
      <Title title={title} />
      <Stack spacing={1.5} alignItems="flex-start">
        <Typography variant="h5" component="h2">
          {tr("ModuleGate.title")}
        </Typography>
        <Typography>{tr("ModuleGate.explain", { module: title })}</Typography>
        {!isOwner(permissions) && (
          <Typography color="text.secondary">{tr("ModuleGate.ask_owner")}</Typography>
        )}
        <Button component={Link} to="/modules" variant="contained">
          {tr("ModuleGate.open")}
        </Button>
      </Stack>
    </Paper>
  );
};
