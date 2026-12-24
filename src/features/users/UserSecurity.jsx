import { useState } from "react";
import { useDataProvider, useGetIdentity, useNotify, useRecordContext, useRefresh } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Button, Divider, List, ListItem, ListItemText, Stack, Typography } from "@mui/material";
import { TemporaryPasswordDialog } from "./TemporaryPasswordDialog";
import { QueryState } from "../../components/QueryState";
import { formatMoment } from "../../utils/datetime";
import { tr } from "../../i18n";
import { deviceLabel } from "../../utils/device";

const CLIENTS = { mobile: tr("UserSecurity.telefon"), admin: tr("UserSecurity.panel") };

// Доступ працівника: вимкнути його самого, окремий пристрій або видати новий пароль.
export const UserSecurity = () => {
  const record = useRecordContext();
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const { identity } = useGetIdentity();
  const [password, setPassword] = useState(null);

  const userId = record?.id;
  const devices = useQuery({
    queryKey: ["user-sessions", userId],
    queryFn: () => dataProvider.getResource(`users/${userId}/sessions`),
    enabled: Boolean(userId),
  });
  const { data: sessions = [], refetch } = devices;

  if (!record) return null;
  const isSelf = record.id === identity?.id;

  const run = async (action, message) => {
    try {
      await action();
      if (message) notify(message, { type: "success" });
      refresh();
      refetch();
    } catch (error) {
      notify(error.message, { type: "error" });
    }
  };

  const resetPassword = () => {
    if (!window.confirm(tr("UserSecurity.skynuty_parol_pratsivnyk_vyide"))) return;
    run(async () => {
      const result = await dataProvider.postAction(`users/${userId}/reset-password`);
      setPassword(result.temporaryPassword);
    });
  };

  const toggleActive = () => {
    if (record.isActive && !window.confirm(tr("UserSecurity.vymknuty_pratsivnyka_usi_ioho"))) return;
    run(
      () => dataProvider.patchAction(`users/${userId}/${record.isActive ? "deactivate" : "activate"}`),
      record.isActive ? tr("UserSecurity.pratsivnyka_vymkneno") : tr("UserSecurity.pratsivnyka_uvimkneno"),
    );
  };

  const revoke = (sessionId) => {
    if (!window.confirm(tr("UserSecurity.vymknuty_tsei_prystrii"))) return;
    run(
      () => dataProvider.deleteAction(`users/${userId}/sessions/${sessionId}`),
      tr("UserSecurity.prystrii_vymkneno"),
    );
  };

  return (
    <Box sx={{ width: "100%", mt: 2 }}>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="h6" gutterBottom>
        {tr("UserSecurity.dostup")}
      </Typography>

      {!isSelf && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Button variant="outlined" onClick={resetPassword}>
            {tr("UserSecurity.skynuty_parol")}
          </Button>
          <Button variant="outlined" color={record.isActive ? "error" : "success"} onClick={toggleActive}>
            {record.isActive
              ? tr("UserSecurity.vymknuty_pratsivnyka")
              : tr("UserSecurity.uvimknuty_pratsivnyka")}
          </Button>
        </Stack>
      )}

      <Typography variant="subtitle2">{tr("UserSecurity.prystroi_z_aktyvnym_vkhodom")}</Typography>
      {!devices.data ? (
        <QueryState query={devices} />
      ) : sessions.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {tr("UserSecurity.nemaie")}
        </Typography>
      ) : (
        <List dense>
          {sessions.map((session) => (
            <ListItem
              key={session.id}
              disableGutters
              // Телефон: кнопка під назвою пристрою, а не поверх неї.
              sx={(theme) => ({
                pr: 12,
                [theme.breakpoints.down("sm")]: {
                  pr: 0,
                  flexWrap: "wrap",
                  "& .MuiListItemSecondaryAction-root": {
                    position: "static",
                    transform: "none",
                    width: "100%",
                  },
                },
              })}
              secondaryAction={
                session.isCurrent ? (
                  <Typography variant="body2" color="text.secondary">
                    {tr("UserSecurity.tsei_prystrii")}
                  </Typography>
                ) : (
                  <Button size="small" color="error" onClick={() => revoke(session.id)}>
                    {tr("UserSecurity.vymknuty")}
                  </Button>
                )
              }
            >
              <ListItemText
                primary={`${CLIENTS[session.client] ?? session.client}: ${deviceLabel(session.deviceName) || tr("UserSecurity.nevidomyi_prystrii")}`}
                secondary={tr("UserSecurity.ostannii_zapyt", { v1: formatMoment(session.lastUsedAt) })}
                sx={{ wordBreak: "break-word" }}
              />
            </ListItem>
          ))}
        </List>
      )}

      <TemporaryPasswordDialog
        login={record.username || record.phone || record.email}
        password={password}
        onClose={() => setPassword(null)}
      />
    </Box>
  );
};
