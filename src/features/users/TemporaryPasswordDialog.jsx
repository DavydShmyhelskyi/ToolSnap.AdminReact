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
import { tr } from "../../i18n";

// Тимчасовий пароль сервер віддає лише раз, тому діалог закривається тільки кнопкою.
export const TemporaryPasswordDialog = ({ login, password, onClose }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = login
      ? tr("TemporaryPasswordDialog.lohin_tymchasovyi_parol", { login, password })
      : password;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={Boolean(password)} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("TemporaryPasswordDialog.tymchasovyi_parol")}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5}>
          {login && (
            <Typography>
              {tr("TemporaryPasswordDialog.lohin")} <b>{login}</b>
            </Typography>
          )}
          <Typography>
            {tr("TemporaryPasswordDialog.parol")}{" "}
            <b style={{ fontFamily: "monospace", fontSize: "1.2rem" }}>{password}</b>
          </Typography>
          <Alert severity="warning">{tr("TemporaryPasswordDialog.parol_pokazano_lyshe_zaraz")}</Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={copy}>
          {copied ? tr("TemporaryPasswordDialog.skopiiovano") : tr("TemporaryPasswordDialog.skopiiuvaty")}
        </Button>
        <Button variant="contained" onClick={onClose}>
          {tr("TemporaryPasswordDialog.hotovo")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
