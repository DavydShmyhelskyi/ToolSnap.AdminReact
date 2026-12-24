import { useState } from "react";
import { Title, useDataProvider, useNotify, usePermissions } from "react-admin";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, Box, Card, CardContent, CircularProgress, Stack, Switch, Typography } from "@mui/material";
import { MODULE_INFO, MODULES_QUERY_KEY, useModules } from "./useModules";
import { formatMoment } from "../../utils/datetime";
import { tr } from "../../i18n";
import { isOwner } from "../../utils/roles";

// Розділ «Модулі»: власник компанії вмикає додаткові модулі компанії. Вимкнення
// нічого не видаляє — дані повертаються, коли модуль увімкнуть знову.
export const ModulesPage = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const { list, query } = useModules();
  const [saving, setSaving] = useState(null);

  const toggle = async (module, enabled) => {
    setSaving(module);
    const result = await dataProvider.sendJson("PUT", `modules/${module}`, { enabled });
    setSaving(null);
    if (!result.ok) {
      notify(
        result.status === 403
          ? tr("ModulesPage.moduli_vmykaie_lyshe_zamovnyk")
          : result.message || tr("ModulesPage.ne_vdalosia_zminyty_modul"),
        {
          type: "error",
        },
      );
      return;
    }
    queryClient.setQueryData(MODULES_QUERY_KEY, result.data);
    notify(enabled ? tr("ModulesPage.modul_uvimkneno") : tr("ModulesPage.modul_vymkneno_dani_zberezheno"), {
      type: "info",
    });
  };

  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Title title={tr("ModulesPage.moduli")} />
      <Typography color="text.secondary">{tr("ModulesPage.oblik_instrumentu_i_tekhniky")}</Typography>
      {!isOwner(permissions) && <Alert severity="info">{tr("ModuleGate.ask_owner")}</Alert>}
      {query.isPending && <CircularProgress size={28} />}
      {query.error && <Alert severity="error">{query.error.message}</Alert>}
      {[list.filter((item) => !item.experimental), list.filter((item) => item.experimental)].map(
        (items, index) =>
          items.length > 0 && (
            <Box key={index} component="section" sx={{ display: "grid", gap: 1.5 }}>
              {index === 1 && (
                <Box>
                  <Typography variant="h5">{tr("ModulesPage.experimental")}</Typography>
                  <Typography color="text.secondary">{tr("ModulesPage.experimental_hint")}</Typography>
                </Box>
              )}
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 380px), 1fr))",
                }}
              >
                {items.map((item) => {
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
                                {tr("ModulesPage.uvimkneno")} {formatMoment(item.enabledAt)}
                              </Typography>
                            )}
                          </Stack>
                          <Switch
                            checked={item.enabled}
                            disabled={!isOwner(permissions) || saving === item.module}
                            onChange={(event) => toggle(item.module, event.target.checked)}
                            slotProps={{ input: { "aria-label": info.title } }}
                          />
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Box>
          ),
      )}
    </Stack>
  );
};
