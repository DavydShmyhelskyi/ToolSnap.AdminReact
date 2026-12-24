import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { API_URL } from "../../config";
import { tr } from "../../i18n";
import { isStrongPassword } from "../../utils/password";

// Перший вхід із тимчасовим паролем: сервер нічого іншого не дозволяє, доки
// його не змінено.
export const ChangeTemporaryPassword = ({ session, currentPassword, onChanged }) => {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!isStrongPassword(password))
      return setError(tr("ChangeTemporaryPassword.parol_maie_mistyty_shchonaimenshe"));
    if (password !== repeat) return setError(tr("ChangeTemporaryPassword.paroli_ne_zbihaiutsia"));
    if (password === currentPassword)
      return setError(tr("ChangeTemporaryPassword.novyi_parol_maie_vidrizniatysia"));

    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/users/${session.userId}/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword: password }),
      });
      if (!response.ok) throw new Error(tr("ChangeTemporaryPassword.ne_vdalosia_zminyty_parol"));
      await onChanged(password);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      noValidate
      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
    >
      <Typography variant="body2">{tr("ChangeTemporaryPassword.vy_uviishly_z_tymchasovym")}</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField
        label={tr("ChangeTemporaryPassword.novyi_parol")}
        type="password"
        name="new-password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus
        fullWidth
      />
      <TextField
        label={tr("ChangeTemporaryPassword.novyi_parol_shche_raz")}
        type="password"
        name="repeat-password"
        autoComplete="new-password"
        value={repeat}
        onChange={(e) => setRepeat(e.target.value)}
        fullWidth
      />
      <Button type="submit" variant="contained" disabled={saving}>
        {tr("ChangeTemporaryPassword.zberehty_i_uviity")}
      </Button>
    </Box>
  );
};
