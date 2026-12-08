import { useState } from "react";
import {
  useDataProvider,
  useGetIdentity,
  useNotify,
  useRecordContext,
  useRefresh,
} from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { TemporaryPasswordDialog } from "./TemporaryPasswordDialog";
import { formatMoment } from "../../utils/datetime";

const CLIENTS = { mobile: "Телефон", admin: "Панель" };

// Доступ працівника: вимкнути його самого, окремий пристрій або видати новий пароль.
export const UserSecurity = () => {
  const record = useRecordContext();
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const { identity } = useGetIdentity();
  const [password, setPassword] = useState(null);

  const userId = record?.id;
  const { data: sessions = [], refetch } = useQuery({
    queryKey: ["user-sessions", userId],
    queryFn: () => dataProvider.getResource(`users/${userId}/sessions`),
    enabled: Boolean(userId),
  });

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
    if (!window.confirm("Скинути пароль? Працівник вийде з усіх пристроїв.")) return;
    run(async () => {
      const result = await dataProvider.postAction(`users/${userId}/reset-password`);
      setPassword(result.temporaryPassword);
    });
  };

  const toggleActive = () => {
    if (record.isActive && !window.confirm("Вимкнути працівника? Усі його пристрої втратять доступ."))
      return;
    run(
      () => dataProvider.patchAction(`users/${userId}/${record.isActive ? "deactivate" : "activate"}`),
      record.isActive ? "Працівника вимкнено" : "Працівника увімкнено"
    );
  };

  const revoke = (sessionId) => {
    if (!window.confirm("Вимкнути цей пристрій?")) return;
    run(() => dataProvider.deleteAction(`users/${userId}/sessions/${sessionId}`), "Пристрій вимкнено");
  };

  return (
    <Box sx={{ width: "100%", mt: 2 }}>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="h6" gutterBottom>
        Доступ
      </Typography>

      {!isSelf && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Button variant="outlined" onClick={resetPassword}>
            Скинути пароль
          </Button>
          <Button variant="outlined" color={record.isActive ? "error" : "success"} onClick={toggleActive}>
            {record.isActive ? "Вимкнути працівника" : "Увімкнути працівника"}
          </Button>
        </Stack>
      )}

      <Typography variant="subtitle2">Пристрої з активним входом</Typography>
      {sessions.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Немає
        </Typography>
      ) : (
        <List dense>
          {sessions.map((session) => (
            <ListItem
              key={session.id}
              disableGutters
              secondaryAction={
                session.isCurrent ? (
                  <Typography variant="body2" color="text.secondary">
                    цей пристрій
                  </Typography>
                ) : (
                  <Button size="small" color="error" onClick={() => revoke(session.id)}>
                    Вимкнути
                  </Button>
                )
              }
            >
              <ListItemText
                primary={`${CLIENTS[session.client] ?? session.client}: ${session.deviceName || "невідомий пристрій"}`}
                secondary={`Останній запит ${formatMoment(session.lastUsedAt)}`}
                sx={{ pr: 12, wordBreak: "break-word" }}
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
