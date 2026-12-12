import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { API_URL } from "../../config";

// Перший вхід із тимчасовим паролем: сервер нічого іншого не дозволяє, доки
// його не змінено.
export const ChangeTemporaryPassword = ({ session, currentPassword, onChanged }) => {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 6) return setError("Пароль має містити щонайменше 6 символів.");
    if (password !== repeat) return setError("Паролі не збігаються.");
    if (password === currentPassword) return setError("Новий пароль має відрізнятися від тимчасового.");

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
      if (!response.ok) throw new Error("Не вдалося змінити пароль.");
      await onChanged(password);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Typography variant="body2">
        Ви увійшли з тимчасовим паролем. Придумайте власний, щоб продовжити.
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField
        label="Новий пароль"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus
        fullWidth
      />
      <TextField
        label="Новий пароль ще раз"
        type="password"
        autoComplete="new-password"
        value={repeat}
        onChange={(e) => setRepeat(e.target.value)}
        fullWidth
      />
      <Button type="submit" variant="contained" disabled={saving}>
        Зберегти й увійти
      </Button>
    </Box>
  );
};
