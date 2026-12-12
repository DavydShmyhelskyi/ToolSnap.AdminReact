import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  Avatar,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import { useNotify } from 'react-admin';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import { tokenManager } from '../../utils/tokenManager';
import { API_URL } from "../../config";
import { tr } from "../../i18n";
import { LanguageCard } from "../../features/translations/LanguageCard";

export const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const notify = useNotify();

  // Edit profile state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // Фото профілю: файл віддається лише з Bearer-токеном, тому тягнемо його
  // вручну й показуємо через blob-URL (як AuthImage у списках).
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileInputRef = useRef(null);

  // Password change dialog
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loadPhoto = async () => {
    const token = tokenManager.getAccessToken();

    try {
      const response = await fetch(`${API_URL}/auth/profile/photo`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 404 - фото просто немає, це не помилка.
      if (!response.ok) {
        setPhotoUrl((previous) => {
          if (previous) URL.revokeObjectURL(previous);
          return null;
        });
        return;
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      setPhotoUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return objectUrl;
      });
    } catch {
      // Немає звʼязку з API - лишаємо заглушку.
    }
  };

  const handlePhotoSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify(tr("ProfilePage.oberit_zobrazhennia"), { type: 'warning' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify(tr("ProfilePage.fail_bilshyi_za_5"), { type: 'warning' });
      return;
    }

    setPhotoBusy(true);

    try {
      const body = new FormData();
      body.append('File', file);

      const response = await fetch(`${API_URL}/auth/profile/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenManager.getAccessToken()}` },
        body,
      });

      if (!response.ok) throw new Error(tr("ProfilePage.ne_vdalosia_zavantazhyty_foto"));

      await loadPhoto();
      notify(tr("ProfilePage.foto_onovleno"), { type: 'success' });
    } catch (err) {
      notify(err.message || tr("ProfilePage.ne_vdalosia_zavantazhyty_foto"), { type: 'error' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePhotoRemove = async () => {
    setPhotoBusy(true);

    try {
      const response = await fetch(`${API_URL}/auth/profile/photo`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenManager.getAccessToken()}` },
      });

      if (!response.ok) throw new Error(tr("ProfilePage.ne_vdalosia_prybraty_foto"));

      setPhotoUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return null;
      });

      notify(tr("ProfilePage.foto_prybrano"), { type: 'info' });
    } catch (err) {
      notify(err.message || tr("ProfilePage.ne_vdalosia_prybraty_foto"), { type: 'error' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const token = tokenManager.getAccessToken();

      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load profile');
      }

      const data = await response.json();
      setProfile(data);
      setFullName(data.fullName || '');
      setEmail(data.email || '');
    } catch (err) {
      setError(err.message);
      notify('Failed to load profile', { type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Відкладаємо на наступний тик: синхронний setState в ефекті спричиняє
    // каскадні рендери (react-hooks/set-state-in-effect).
    const timer = setTimeout(() => {
      loadProfile();
      loadPhoto();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateProfile = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      const token = tokenManager.getAccessToken();

      const response = await fetch(`${API_URL}/users/${profile.userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          email,
          roleId: null, // Keep current role
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      setSuccess('Profile updated successfully');
      notify('Profile updated', { type: 'success' });
      
      // Reload profile
      await loadProfile();
    } catch (err) {
      setError(err.message);
      notify('Failed to update profile', { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      setPasswordError('');

      if (newPassword !== confirmPassword) {
        setPasswordError(tr("ProfilePage.novyi_parol_i_pidtverdzhennia"));
        return;
      }

      if (newPassword.length < 6) {
        setPasswordError(tr("ProfilePage.parol_maie_mistyty_shchonaimenshe"));
        return;
      }

      setSaving(true);
      const token = tokenManager.getAccessToken();

      const response = await fetch(`${API_URL}/users/${profile.userId}/change-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || tr("ProfilePage.ne_vdalosia_zminyty_parol"));
      }

      notify(tr("ProfilePage.parol_zmineno"), { type: 'success' });
      setPasswordDialogOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message);
      notify('Failed to change password', { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        {/* Фото профілю: клік по значку камери відкриває вибір файлу. */}
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={photoUrl ?? undefined}
            sx={{ width: 84, height: 84, bgcolor: 'primary.main' }}
          >
            <PersonIcon fontSize="large" />
          </Avatar>

          <Tooltip title={photoUrl ? tr("ProfilePage.zaminyty_foto") : tr("ProfilePage.dodaty_foto")}>
            <span>
              <IconButton
                onClick={() => fileInputRef.current?.click()}
                disabled={photoBusy}
                size="small"
                sx={{
                  position: 'absolute',
                  right: -6,
                  bottom: -6,
                  bgcolor: 'background.paper',
                  border: 1,
                  borderColor: 'divider',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                {photoBusy ? (
                  <CircularProgress size={18} />
                ) : (
                  <PhotoCameraRoundedIcon fontSize="small" />
                )}
              </IconButton>
            </span>
          </Tooltip>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handlePhotoSelected}
          />
        </Box>

        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            My Profile
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your account settings
          </Typography>

          {photoUrl && (
            <Button
              size="small"
              color="inherit"
              startIcon={<DeleteRoundedIcon fontSize="small" />}
              onClick={handlePhotoRemove}
              disabled={photoBusy}
              sx={{ mt: 0.5, px: 0 }}
            >
              {tr("ProfilePage.prybraty_foto")}
            </Button>
          )}
        </Box>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Profile Info Card */}
      <LanguageCard />

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <PersonIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Profile Information
            </Typography>
          </Stack>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={saving}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={saving}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Role"
                value={profile?.role || 'N/A'}
                disabled
                InputProps={{
                  endAdornment: (
                    <Chip
                      label={profile?.role}
                      size="small"
                      color="primary"
                      sx={{ fontWeight: 600 }}
                    />
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleUpdateProfile}
              disabled={saving}
              sx={{ minWidth: 150 }}
            >
              {saving ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
            <Button
              variant="outlined"
              onClick={loadProfile}
              disabled={saving}
            >
              Cancel
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Security Card */}
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <LockIcon color="secondary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Security
            </Typography>
          </Stack>
          <Divider sx={{ mb: 3 }} />

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {tr("ProfilePage.chas_vid_chasu_zminiuite")}
          </Typography>

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<LockIcon />}
            onClick={() => setPasswordDialogOpen(true)}
          >
            {tr("ProfilePage.zminyty_parol")}
          </Button>
        </CardContent>
      </Card>

      {/* Діалог зміни пароля */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => setPasswordDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{tr("ProfilePage.zmina_parolia")}</DialogTitle>
        {/* Справжня форма: менеджер паролів бачить поточний і новий пароль та пропонує зберегти. */}
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            handleChangePassword();
          }}
        >
        <DialogContent>
          {passwordError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {passwordError}
            </Alert>
          )}

          <TextField
            fullWidth
            label={tr("ProfilePage.potochnyi_parol")}
            type="password"
            name="current-password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            sx={{ mb: 2, mt: 1 }}
            disabled={saving}
          />
          <TextField
            fullWidth
            label={tr("ProfilePage.novyi_parol")}
            type="password"
            name="new-password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 2 }}
            disabled={saving}
          />
          <TextField
            fullWidth
            label={tr("ProfilePage.povtorit_novyi_parol")}
            type="password"
            name="repeat-password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={saving}
          />
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={() => setPasswordDialogOpen(false)} disabled={saving}>
            {tr("ProfilePage.skasuvaty")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : tr("ProfilePage.zminyty_parol")}
          </Button>
        </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};
