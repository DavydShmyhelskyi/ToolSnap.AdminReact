import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress, Stack, TextField, Typography,
} from '@mui/material';
import { Title, useDataProvider, useGetIdentity, useNotify } from 'react-admin';
import PersonIcon from '@mui/icons-material/Person';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import { tokenManager } from '../../utils/tokenManager';
import { API_URL } from '../../config';
import { roleLabel } from '../../utils/roles';
import { ThemeChoices } from '../../components/ThemeChoices';
import { LanguageCard } from '../../features/translations/LanguageCard';
import { dateLocale, tr } from '../../i18n';

const authorized = () => ({ Authorization: `Bearer ${tokenManager.getAccessToken()}` });

// Картка розділу: заголовок і вміст; кожен розділ зберігається окремо.
const Section = ({ title, children }) => (
  <Card component="section" aria-label={title}>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
      {children}
    </CardContent>
  </Card>
);

const Photo = () => {
  const notify = useNotify();
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  const show = useCallback((next) => setUrl((previous) => {
    if (previous) URL.revokeObjectURL(previous);
    return next;
  }), []);

  // Файл віддається лише з токеном, тому тягнемо його вручну. 404 — фото немає.
  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/auth/profile/photo`, { headers: authorized() });
      show(response.ok ? URL.createObjectURL(await response.blob()) : null);
    } catch {
      // Немає зв'язку — лишається значок.
    }
  }, [show]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const change = async (request, done, failed) => {
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/auth/profile/photo`, { ...request, headers: authorized() });
      if (!response.ok) throw new Error(failed);
      await load();
      window.dispatchEvent(new Event('toolsnap:photo'));
      notify(done, { type: 'success' });
    } catch {
      notify(failed, { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const pick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return notify(tr('ProfilePage.oberit_zobrazhennia'), { type: 'warning' });
    if (file.size > 5 * 1024 * 1024) return notify(tr('ProfilePage.fail_bilshyi_za_5'), { type: 'warning' });
    const body = new FormData();
    body.append('File', file);
    change({ method: 'POST', body }, tr('ProfilePage.foto_onovleno'), tr('ProfilePage.ne_vdalosia_zavantazhyty_foto'));
  };

  return (
    <Stack alignItems="center" spacing={1}>
      <Avatar src={url ?? undefined} sx={{ width: 104, height: 104, bgcolor: 'primary.main' }}>
        <PersonIcon sx={{ fontSize: 56 }} />
      </Avatar>
      <Button size="small" variant="outlined" startIcon={<PhotoCameraRoundedIcon />} disabled={busy}
        onClick={() => input.current?.click()}>
        {url ? tr('ProfilePage.zaminyty_foto') : tr('ProfilePage.dodaty_foto')}
      </Button>
      {url && (
        <Button size="small" color="inherit" startIcon={<DeleteRoundedIcon />} disabled={busy}
          onClick={() => change({ method: 'DELETE' }, tr('ProfilePage.foto_prybrano'),
            tr('ProfilePage.ne_vdalosia_prybraty_foto'))}>
          {tr('ProfilePage.prybraty_foto')}
        </Button>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
    </Stack>
  );
};

const NameForm = ({ profile, onSaved }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [name, setName] = useState(profile.fullName ?? '');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    // Пошту, телефон і роль не передаємо: вони лишаються як були.
    const result = await dataProvider.sendJson('PUT', `users/${profile.userId}`, { fullName: name.trim() });
    setSaving(false);
    if (!result.ok) return notify(result.message || tr('ProfilePage.ne_vdalosia_zberehty'), { type: 'error' });
    notify(tr('ProfilePage.zbereheno'), { type: 'success' });
    onSaved(name.trim());
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
      <TextField size="small" label={tr('ProfilePage.imia')} name="name" autoComplete="name" value={name}
        onChange={(e) => setName(e.target.value)} sx={{ flex: '1 1 240px' }} />
      <Button type="submit" variant="contained" loading={saving}
        disabled={!name.trim() || name.trim() === profile.fullName}>
        {tr('ProfilePage.zberehty')}
      </Button>
    </Box>
  );
};

const EmailSection = ({ profile }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const path = `users/${profile.userId}/email-change`;
  const [pending, setPending] = useState(null);
  const [notDelivered, setNotDelivered] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    dataProvider.getResource(path)
      .then((data) => {
        setPending(data?.pendingEmail ? data : null);
        setNotDelivered(Boolean(data?.notDelivered));
      })
      .catch(() => {});
  }, [dataProvider, path]);

  useEffect(() => {
    load();
    // Посилання з листа відкривають в іншій вкладці: повернувшись, бачимо новий стан.
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);

  const send = async (method, url, body) => {
    setBusy(true);
    setError('');
    const result = await dataProvider.sendJson(method, url, body);
    setBusy(false);
    if (!result.ok) {
      setError(result.message || tr('ProfilePage.ne_vdalosia_zberehty'));
      return null;
    }
    return result;
  };

  const sent = (result) => {
    setPending(result.data);
    setNotDelivered(Boolean(result.data.notDelivered));
    if (result.data.notDelivered) notify(tr('ProfilePage.lyst_ne_nadislano'), { type: 'warning' });
    else notify(tr('ProfilePage.lyst_nadislano', { email: result.data.pendingEmail }), { type: 'success' });
  };

  const submit = async (event) => {
    event.preventDefault();
    const result = await send('POST', path, { newEmail: email.trim(), currentPassword: password });
    if (!result) return;
    setEmail('');
    setPassword('');
    sent(result);
  };

  return (
    <Section title={tr('ProfilePage.poshta')}>
      <Box>
        <Typography variant="body2" color="text.secondary">{tr('ProfilePage.chynna_poshta')}</Typography>
        <Typography sx={{ overflowWrap: 'anywhere' }}>{profile.email || tr('ProfilePage.poshty_nemaie')}</Typography>
      </Box>

      {notDelivered && <Alert severity="warning">{tr('ProfilePage.lysty_v_zhurnali')}</Alert>}

      {pending && (
        <Alert severity="info">
          <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
            {tr('ProfilePage.ochikuie_pidtverdzhennia', { email: pending.pendingEmail })}
          </Typography>
          <Typography variant="body2">
            {tr('ProfilePage.vidkryite_lyst', {
              until: new Date(pending.expiresAt).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' }),
            })}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
            <Button size="small" variant="outlined" disabled={busy}
              onClick={async () => { const result = await send('POST', `${path}/resend`); if (result) sent(result); }}>
              {tr('ProfilePage.nadislaty_shche_raz')}
            </Button>
            <Button size="small" color="inherit" disabled={busy}
              onClick={async () => {
                if (!(await send('DELETE', path))) return;
                setPending(null);
                notify(tr('ProfilePage.zminu_skasovano'), { type: 'info' });
              }}>
              {tr('ProfilePage.skasuvaty_zminu')}
            </Button>
          </Stack>
        </Alert>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" type="email" name="new-email" autoComplete="email" required
          label={tr('ProfilePage.nova_poshta')} value={email} onChange={(e) => setEmail(e.target.value)}
          sx={{ flex: '1 1 220px' }} />
        <TextField size="small" type="password" name="current-password" autoComplete="current-password" required
          label={tr('ProfilePage.potochnyi_parol')} value={password} onChange={(e) => setPassword(e.target.value)}
          sx={{ flex: '1 1 180px' }} />
        <Button type="submit" variant="contained" loading={busy} disabled={!email.trim() || !password}>
          {tr('ProfilePage.nadislaty_lyst')}
        </Button>
      </Box>
    </Section>
  );
};

const PasswordSection = ({ profile, onChanged }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [values, setValues] = useState({ current: '', next: '', repeat: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const field = (key) => ({ value: values[key], onChange: (e) => setValues({ ...values, [key]: e.target.value }) });

  const submit = async (event) => {
    event.preventDefault();
    if (values.next.length < 6) return setError(tr('ProfilePage.parol_maie_mistyty_shchonaimenshe'));
    if (values.next !== values.repeat) return setError(tr('ProfilePage.novyi_parol_i_pidtverdzhennia'));
    setError('');
    setSaving(true);
    const result = await dataProvider.sendJson('PATCH', `users/${profile.userId}/change-password`,
      { currentPassword: values.current, newPassword: values.next });
    setSaving(false);
    if (!result.ok) return setError(result.message || tr('ProfilePage.ne_vdalosia_zminyty_parol'));
    setValues({ current: '', next: '', repeat: '' });
    notify(tr('ProfilePage.parol_zmineno'), { type: 'success' });
    onChanged();
  };

  return (
    <Section title={tr('ProfilePage.zminyty_parol')}>
      {error && <Alert severity="error">{error}</Alert>}
      {/* Справжня форма з іменем користувача: менеджер паролів знає, чий пароль оновити. */}
      <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <input type="text" name="username" autoComplete="username" value={profile.email ?? ''} readOnly hidden />
        <TextField size="small" type="password" name="current-password" autoComplete="current-password" required
          label={tr('ProfilePage.potochnyi_parol')} {...field('current')} sx={{ flex: '1 1 180px' }} />
        <TextField size="small" type="password" name="new-password" autoComplete="new-password" required
          label={tr('ProfilePage.novyi_parol')} {...field('next')} sx={{ flex: '1 1 180px' }} />
        <TextField size="small" type="password" name="repeat-password" autoComplete="new-password" required
          label={tr('ProfilePage.povtorit_novyi_parol')} {...field('repeat')} sx={{ flex: '1 1 180px' }} />
        <Button type="submit" variant="contained" loading={saving}
          disabled={!values.current || !values.next || !values.repeat}>
          {tr('ProfilePage.zminyty_parol')}
        </Button>
      </Box>
    </Section>
  );
};

export const ProfilePage = () => {
  const dataProvider = useDataProvider();
  const { refetch } = useGetIdentity();
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  // Після зміни пароля попередній запит на нову пошту вже не діє: читаємо розділ заново.
  const [passwordVersion, setPasswordVersion] = useState(0);

  const load = useCallback(() => {
    dataProvider.getResource('auth/profile')
      .then((data) => { setFailed(false); setProfile(data); })
      .catch(() => setFailed(true));
  }, [dataProvider]);

  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);

  const saved = (fullName) => {
    setProfile((current) => ({ ...current, fullName }));
    const info = tokenManager.getUserInfo();
    if (info) tokenManager.setUserInfo({ ...info, fullName });
    refetch?.();
  };

  if (!profile) {
    return failed
      ? <Alert severity="error" sx={{ m: 2 }}>{tr('ProfilePage.ne_vdalosia_zavantazhyty')}</Alert>
      : <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 2, display: 'grid', gap: 2, alignItems: 'start', maxWidth: 1400,
      gridTemplateColumns: { xs: '1fr', md: '280px 1fr' } }}>
      <Title title={tr('Layout.mii_profil')} />
      <Card>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, textAlign: 'center' }}>
          <Photo />
          <Typography variant="h6" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{profile.fullName}</Typography>
          <Chip color="primary" size="small" label={roleLabel(profile.role)}
            aria-label={`${tr('ProfilePage.rol')}: ${roleLabel(profile.role)}`} />
          {profile.email && (
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
              {profile.email}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: '1fr', xl: '1fr 1fr' } }}>
        <Section title={tr('ProfilePage.osobysti_dani')}>
          <NameForm profile={profile} onSaved={saved} />
        </Section>
        <Section title={tr('ProfilePage.vyhliad_i_mova')}>
          <LanguageCard />
          <ThemeChoices />
        </Section>
        <EmailSection key={passwordVersion} profile={profile} />
        <PasswordSection profile={profile} onChanged={() => setPasswordVersion((v) => v + 1)} />
      </Box>
    </Box>
  );
};
