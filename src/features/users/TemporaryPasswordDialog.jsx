import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";

// Тимчасовий пароль сервер віддає лише раз, тому діалог закривається тільки кнопкою.
export const TemporaryPasswordDialog = ({ login, password, onClose }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = login ? `Логін: ${login}\nТимчасовий пароль: ${password}` : password;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={Boolean(password)} maxWidth="xs" fullWidth>
      <DialogTitle>Тимчасовий пароль</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5}>
          {login && (
            <Typography>
              Логін: <b>{login}</b>
            </Typography>
          )}
          <Typography>
            Пароль: <b style={{ fontFamily: "monospace", fontSize: "1.2rem" }}>{password}</b>
          </Typography>
          <Alert severity="warning">
            Пароль показано лише зараз. Передайте його працівнику: при першому вході
            застосунок попросить задати власний.
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={copy}>{copied ? "Скопійовано" : "Скопіювати"}</Button>
        <Button variant="contained" onClick={onClose}>
          Готово
        </Button>
      </DialogActions>
    </Dialog>
  );
};
