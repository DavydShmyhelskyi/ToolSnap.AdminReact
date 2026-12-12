import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Tooltip from '@mui/material/Tooltip';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import { styled } from '@mui/material/styles';
import { useLogin, useNotify } from 'react-admin';
import ForgotPassword from './components/ForgotPassword';
import { ChangeTemporaryPassword } from './ChangeTemporaryPassword';
import CodeLogin from './CodeLogin';
import { tr } from "../../i18n";

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: '0 auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '450px',
  },
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  width: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    backgroundImage:
      'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
    backgroundRepeat: 'no-repeat',
    ...theme.applyStyles('dark', {
      backgroundImage:
        'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    }),
  },
}));

export default function SignIn() {
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [temporary, setTemporary] = React.useState(null);
  const login = useLogin();
  const notify = useNotify();

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const validateInputs = () => {
    const loginField = document.getElementById('login');
    const password = document.getElementById('password');

    let isValid = true;

    if (!loginField.value.trim()) {
      setEmailError(true);
      setEmailErrorMessage(tr("SignIn.vvedit_poshtu_telefon_abo"));
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage('');
    }

    if (!password.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage(tr("SignIn.parol_maie_mistyty_shchonaimenshe"));
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }

    return isValid;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateInputs()) {
      return;
    }

    setLoading(true);
    setError('');

    const data = new FormData(event.currentTarget);
    const loginName = data.get('username').trim();
    const password = data.get('password');

    try {
      await login({ login: loginName, password });
    } catch (err) {
      if (err.mustChangePassword) {
        setTemporary({ ...err.mustChangePassword, login: loginName, password });
        setLoading(false);
        return;
      }
      setError(err.message || tr("SignIn.ne_vdalosia_uviity"));
      setLoading(false);
      notify(tr("SignIn.ne_vdalosia_uviity"), { type: 'warning' });
    }
  };

  return (
    <SignInContainer direction="column">
      <Card variant="outlined">
          <Typography
            component="h1"
            variant="h4"
            sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}
          >
            {tr("SignIn.vkhid")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ width: '100%' }}>
            {tr("SignIn.toolsnap_oblik_instrumentu")}
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {temporary && (
            <ChangeTemporaryPassword
              session={temporary}
              currentPassword={temporary.password}
              onChanged={(newPassword) => login({ login: temporary.login, password: newPassword })}
            />
          )}

          {!temporary && <CodeLogin />}

          {/* Пароль — лише для розробки; на хостингу сервер його не приймає. */}
          {!temporary && import.meta.env.DEV && <Divider>{tr("SignIn.abo_parolem_rozrobka")}</Divider>}

          <Box
            component="form"
            hidden={Boolean(temporary)}
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: temporary || !import.meta.env.DEV ? 'none' : 'flex',
              flexDirection: 'column',
              width: '100%',
              gap: 2,
            }}
          >
            <FormControl>
              <FormLabel htmlFor="login">{tr("SignIn.poshta_telefon_abo_im")}</FormLabel>
              <TextField
                error={emailError}
                helperText={emailErrorMessage}
                id="login"
                type="text"
                name="username"
                autoComplete="username"
                autoFocus
                required
                fullWidth
                variant="outlined"
                color={emailError ? 'error' : 'primary'}
                disabled={loading}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="password">{tr("SignIn.parol")}</FormLabel>
              <TextField
                error={passwordError}
                helperText={passwordErrorMessage}
                name="password"
                placeholder="••••••"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                autoFocus
                required
                fullWidth
                variant="outlined"
                color={passwordError ? 'error' : 'primary'}
                disabled={loading}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip title={showPassword ? tr("SignIn.skhovaty_parol") : tr("SignIn.pokazaty_parol")}>
                          <span>
                            <IconButton
                              // type="button" обов'язково: кнопка всередині
                              // <form> інакше вважається submit і надсилає форму.
                              type="button"
                              onClick={() => setShowPassword((visible) => !visible)}
                              aria-label={showPassword ? tr("SignIn.skhovaty_parol") : tr("SignIn.pokazaty_parol")}
                              aria-pressed={showPassword}
                              edge="end"
                              size="small"
                              disabled={loading}
                            >
                              {showPassword ? (
                                <VisibilityOffRoundedIcon fontSize="small" />
                              ) : (
                                <VisibilityRoundedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </FormControl>
            <FormControlLabel
              control={<Checkbox value="remember" color="primary" disabled={loading} />}
              label={tr("SignIn.zapam_iataty_mene")}
            />
            <ForgotPassword open={open} handleClose={handleClose} />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              onClick={validateInputs}
              disabled={loading}
              sx={{
                position: 'relative',
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ position: 'absolute' }} /> : tr("SignIn.uviity")}
              {loading && <span style={{ visibility: 'hidden' }}>{tr("SignIn.uviity")}</span>}
            </Button>
            <Link
              component="button"
              type="button"
              onClick={handleClickOpen}
              variant="body2"
              sx={{ alignSelf: 'center' }}
              disabled={loading}
            >
              {tr("SignIn.zabuly_parol")}
            </Link>
          </Box>
        </Card>
    </SignInContainer>
  );
}
