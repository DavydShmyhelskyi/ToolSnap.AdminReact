import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { useLogin } from "react-admin";
import ForgotPassword from "./components/ForgotPassword";
import { ChangeTemporaryPassword } from "./ChangeTemporaryPassword";
import CodeLogin from "./CodeLogin";
import { API_URL } from "../../config";
import { tr } from "../../i18n";

// Чи приймає сервер пароль у панель. Типово так; форму ховаємо, лише коли сервер каже «ні».
const usePasswordLogin = () => {
  const [allowed, setAllowed] = useState(true);
  useEffect(() => {
    let cancelled = false;
    Promise.resolve(fetch(`${API_URL}/auth/admin-login/methods`))
      .then((response) => (response?.ok ? response.json() : null))
      .then((methods) => !cancelled && methods && setAllowed(Boolean(methods.password)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return allowed;
};

const Brand = () => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <Box
      aria-hidden
      sx={{
        width: 44,
        height: 44,
        flexShrink: 0,
        bgcolor: "primary.main",
        mask: "url(/logo.png) center / contain no-repeat",
        WebkitMask: "url(/logo.png) center / contain no-repeat",
      }}
    />
    <Box>
      <Typography sx={{ fontSize: "1.25rem", fontWeight: 800, lineHeight: 1.2 }}>ToolSnap</Typography>
      <Typography variant="body2" color="text.secondary">
        {tr("SignIn.oblik_instrumentu")}
      </Typography>
    </Box>
  </Stack>
);

const PasswordForm = ({ onTemporary }) => {
  const login = useLogin();
  const [visible, setVisible] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState({});

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get("username").trim();
    const password = data.get("password");
    const errors = {
      username: name ? "" : tr("SignIn.vvedit_poshtu_telefon_abo"),
      password: password.length >= 6 ? "" : tr("SignIn.parol_maie_mistyty_shchonaimenshe"),
    };
    setMissing(errors);
    if (errors.username || errors.password) return;

    setLoading(true);
    setError("");
    try {
      await login({ login: name, password });
    } catch (err) {
      setLoading(false);
      if (err.mustChangePassword) return onTemporary({ ...err.mustChangePassword, login: name, password });
      setError(err.message || tr("SignIn.ne_vdalosia_uviity"));
    }
  };

  const eye = visible ? tr("SignIn.skhovaty_parol") : tr("SignIn.pokazaty_parol");

  return (
    <Box
      component="form"
      onSubmit={submit}
      noValidate
      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
    >
      {error && <Alert severity="error">{error}</Alert>}
      {/* name і autocomplete — те, за чим менеджер паролів знаходить поля. */}
      <TextField
        id="login"
        name="username"
        autoComplete="username"
        type="text"
        autoFocus
        required
        fullWidth
        label={tr("SignIn.poshta_telefon_abo_im")}
        disabled={loading}
        error={Boolean(missing.username)}
        helperText={missing.username}
      />
      <TextField
        id="password"
        name="password"
        autoComplete="current-password"
        required
        fullWidth
        type={visible ? "text" : "password"}
        label={tr("SignIn.parol")}
        disabled={loading}
        error={Boolean(missing.password)}
        helperText={missing.password}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title={eye}>
                  {/* type="button": інакше кнопка в формі надсилає її. */}
                  <IconButton
                    type="button"
                    edge="end"
                    size="small"
                    aria-label={eye}
                    aria-pressed={visible}
                    onClick={() => setVisible((v) => !v)}
                  >
                    {visible ? (
                      <VisibilityOffRoundedIcon fontSize="small" />
                    ) : (
                      <VisibilityRoundedIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          },
        }}
      />
      <Link
        component="button"
        type="button"
        variant="body2"
        sx={{ alignSelf: "flex-end", mt: -1 }}
        onClick={() => setForgot(true)}
      >
        {tr("SignIn.zabuly_parol")}
      </Link>
      <Button type="submit" fullWidth variant="contained" size="large" loading={loading}>
        {tr("SignIn.uviity")}
      </Button>
      <ForgotPassword open={forgot} handleClose={() => setForgot(false)} />
    </Box>
  );
};

export default function SignIn() {
  const login = useLogin();
  const passwordLogin = usePasswordLogin();
  const [temporary, setTemporary] = useState(null);

  return (
    <Box
      component="main"
      sx={(theme) => ({
        minHeight: "100dvh",
        width: "100%",
        display: "grid",
        placeItems: "center",
        p: 2,
        background: `radial-gradient(ellipse at 50% 0%, ${theme.palette.primary.main}22, transparent 60%), ${theme.palette.background.default}`,
      })}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
        }}
      >
        <Brand />
        <Typography component="h1" variant="h5" sx={{ fontWeight: 800 }}>
          {tr("SignIn.vkhid")}
        </Typography>

        {temporary ? (
          <ChangeTemporaryPassword
            session={temporary}
            currentPassword={temporary.password}
            onChanged={(newPassword) => login({ login: temporary.login, password: newPassword })}
          />
        ) : passwordLogin ? (
          <>
            <PasswordForm onTemporary={setTemporary} />
            <Divider>
              <Typography variant="body2" color="text.secondary">
                {tr("SignIn.abo")}
              </Typography>
            </Divider>
            <CodeLogin secondary />
          </>
        ) : (
          <CodeLogin />
        )}
      </Card>
    </Box>
  );
}
