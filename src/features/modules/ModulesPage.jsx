import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { MODULE_INFO, MODULES_QUERY_KEY, useModules } from "./useModules";
import { formatMoment } from "../../utils/datetime";

// Розділ «Модулі»: замовник вмикає додаткові модулі компанії. Вимкнення
// нічого не видаляє — дані повертаються, коли модуль увімкнуть знову.
export const ModulesPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const { list, query } = useModules();
  const [saving, setSaving] = useState(null);

  const toggle = async (module, enabled) => {
    setSaving(module);
    const result = await dataProvider.sendJson("PUT", `modules/${module}`, { enabled });
    setSaving(null);
    if (!result.ok) {
      notify(result.status === 403 ? "Модулі вмикає лише замовник." : result.message || "Не вдалося змінити модуль", {
        type: "error",
      });
      return;
    }
    queryClient.setQueryData(MODULES_QUERY_KEY, result.data);
    notify(enabled ? "Модуль увімкнено" : "Модуль вимкнено. Дані збережено.", { type: "info" });
  };

  return (
    <Stack spacing={2} sx={{ p: 2, maxWidth: 820 }}>
      <Title title="Модулі" />
      <Typography variant="h5">Модулі</Typography>
      <Typography color="text.secondary">
        Облік інструменту й техніки працює завжди. Додаткові модулі вмикаються окремо для вашої компанії;
        вимкнений модуль зникає з меню й застосунку, але його дані зберігаються.
      </Typography>
      {query.isPending && <CircularProgress size={28} />}
      {query.error && <Alert severity="error">{query.error.message}</Alert>}
      {list.map((item) => {
        const info = MODULE_INFO[item.module] ?? { title: item.module, description: "" };
        return (
          <Card key={item.module} variant="outlined">
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Stack sx={{ flex: 1 }} spacing={0.5}>
                  <Typography variant="h6">{info.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {info.description}
                  </Typography>
                  {item.enabled && item.enabledAt && (
                    <Typography variant="caption" color="text.secondary">
                      Увімкнено {formatMoment(item.enabledAt)}
                    </Typography>
                  )}
                </Stack>
                <Switch
                  checked={item.enabled}
                  disabled={saving === item.module}
                  onChange={(event) => toggle(item.module, event.target.checked)}
                  inputProps={{ "aria-label": info.title }}
                />
              </Stack>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
};
