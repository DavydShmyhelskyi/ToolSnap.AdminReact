import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Title, useDataProvider, useGetIdentity, useNotify, useTranslate } from "react-admin";
import PersonIcon from "@mui/icons-material/Person";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import { tokenManager } from "../../utils/tokenManager";
import { API_URL } from "../../config";
import { isAppDeveloper, roleLabel } from "../../utils/roles";
import { isStrongPassword } from "../../utils/password";
import { AccentPicker, ModeToggle } from "../../components/ThemeChoices";
import { languageOptions, useLanguageSettings } from "../../features/translations/languageSettings";
import { showcaseHeaders, showcaseUser } from "../../features/showcase/showcase";
import { currentLanguage, dateLocale, tr } from "../../i18n";

// У режимі презентації фото — вигаданої людини, а не самого розробника.
const authorized = async () => ({
  Authorization: `Bearer ${await tokenManager.ensureAccessToken()}`,
  ...showcaseHeaders(),
});

// Картка розділу: заголовок, за потреби пояснення під ним і вміст.
const Section = ({ title, hint, children }) => (
  <Card component="section" aria-label={title}>
    <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
      <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary" component="p">
          {hint}
        </Typography>
      )}
      <Stack divider={<Divider flexItem />} sx={{ mt: 1 }}>
        {children}
      </Stack>
    </CardContent>
  </Card>
);

// Рядок «підпис — значення — кнопка» або «підпис — керування праворуч».
// На вузькому екрані підпис стає окремим рядком.
const Row = ({ label, action, children }) => (
  <Box
    sx={{
      display: "grid",
      alignItems: "center",
      columnGap: 2,
      rowGap: 0.75,
      py: 1.5,
      gridTemplateColumns: {
        xs: action ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)",
        sm: action ? "200px minmax(0, 1fr) auto" : "200px minmax(0, 1fr)",
      },
    }}
  >
    <Typography variant="body2" color="text.secondary" sx={{ gridColumn: { xs: "1 / -1", sm: "auto" } }}>
      {label}
    </Typography>
    <Box
      sx={{
        minWidth: 0,
        overflowWrap: "anywhere",
        ...(!action && { justifySelf: { xs: "start", sm: "end" } }),
      }}
    >
      {children}
    </Box>
    {action}
  </Box>
);

const ChangeButton = ({ label, onClick }) => (
  <Button
    size="small"
    variant="outlined"
    onClick={onClick}
    aria-label={`${tr("ProfilePage.zminyty")}: ${label}`}
  >
    {tr("ProfilePage.zminyty")}
  </Button>
);

/**
 * Вікно з формою. Після закриття поля очищаються; поки триває запит, вікно не закрити.
 */
const FormDialog = ({ open, title, submitLabel, disabled, busy, onClose, onReset, onSubmit, children }) => {
  const translate = useTranslate();
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      fullWidth
      maxWidth="xs"
      slotProps={{ transition: { onExited: onReset } }}
    >
      <Box component="form" onSubmit={onSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {children}
          </Stack>
        </DialogContent>
        {/* gap замість відступу MUI: перенесена на вузькому екрані кнопка стає рівно праворуч. */}
        <DialogActions disableSpacing sx={{ px: 3, pb: 2, flexWrap: "wrap", gap: 1 }}>
          <Button type="button" onClick={onClose} disabled={busy}>
            {translate("ra.action.cancel")}
          </Button>
          <Button type="submit" variant="contained" loading={busy} disabled={disabled}>
            {submitLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

// Приховане ім'я користувача: менеджер паролів знає, чий пароль у формі.
const UsernameField = ({ value }) => (
  <input type="text" name="username" autoComplete="username" value={value ?? ""} readOnly hidden />
);

const Photo = () => {
  const notify = useNotify();
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(null);
  const input = useRef(null);

  const show = useCallback(
    (next) =>
      setUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return next;
      }),
    [],
  );

  // Файл віддається лише з токеном, тому тягнемо його вручну. 404 — фото немає.
  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/auth/profile/photo`, { headers: await authorized() });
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
      const response = await fetch(`${API_URL}/auth/profile/photo`, {
        ...request,
        headers: await authorized(),
      });
      if (!response.ok) throw new Error(failed);
      await load();
      window.dispatchEvent(new Event("toolsnap:photo"));
      notify(done, { type: "success" });
    } catch {
      notify(failed, { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const pick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return notify(tr("ProfilePage.oberit_zobrazhennia"), { type: "warning" });
    if (file.size > 5 * 1024 * 1024) return notify(tr("ProfilePage.fail_bilshyi_za_5"), { type: "warning" });
    const body = new FormData();
    body.append("File", file);
    change(
      { method: "POST", body },
      tr("ProfilePage.foto_onovleno"),
      tr("ProfilePage.ne_vdalosia_zavantazhyty_foto"),
    );
  };

  const openPicker = () => input.current?.click();

  return (
    <Box sx={{ position: "relative", flexShrink: 0 }}>
      <Avatar src={url ?? undefined} sx={{ width: 96, height: 96, bgcolor: "primary.main" }}>
        <PersonIcon sx={{ fontSize: 52 }} />
      </Avatar>
      {/* Поки фото немає, кнопка одразу відкриває вибір файлу; з фото — меню. */}
      <IconButton
        size="small"
        disabled={busy}
        aria-haspopup={url ? "menu" : undefined}
        aria-label={url ? tr("ProfilePage.foto_profiliu") : tr("ProfilePage.dodaty_foto")}
        onClick={(event) => (url ? setMenu(event.currentTarget) : openPicker())}
        sx={{
          position: "absolute",
          right: -6,
          bottom: -6,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        {busy ? <CircularProgress size={18} /> : <PhotoCameraRoundedIcon fontSize="small" />}
      </IconButton>
      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
        <MenuItem
          onClick={() => {
            setMenu(null);
            openPicker();
          }}
        >
          <ListItemIcon>
            <PhotoCameraRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{tr("ProfilePage.zaminyty_foto")}</ListItemText>
        </MenuItem>
        {url && (
          <MenuItem
            onClick={() => {
              setMenu(null);
              change(
                { method: "DELETE" },
                tr("ProfilePage.foto_prybrano"),
                tr("ProfilePage.ne_vdalosia_prybraty_foto"),
              );
            }}
          >
            <ListItemIcon>
              <DeleteRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{tr("ProfilePage.prybraty_foto")}</ListItemText>
          </MenuItem>
        )}
      </Menu>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
    </Box>
  );
};

const NameRow = ({ profile, onSaved }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const label = tr("ProfilePage.imia");

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    // Пошту, телефон і роль не передаємо: вони лишаються як були.
    const result = await dataProvider.sendJson("PUT", `users/${profile.userId}`, { fullName: name.trim() });
    setSaving(false);
    if (!result.ok)
      return notify(result.message || tr("ProfilePage.ne_vdalosia_zberehty"), { type: "error" });
    notify(tr("ProfilePage.zbereheno"), { type: "success" });
    onSaved(name.trim());
    setOpen(false);
  };

  return (
    <>
      <Row
        label={label}
        // Розробникові сервер ім'я міняти не дає: воно не належить жодній компанії-клієнту.
        action={
          !isAppDeveloper(profile.role) && (
            <ChangeButton
              label={label}
              onClick={() => {
                setName(profile.fullName ?? "");
                setOpen(true);
              }}
            />
          )
        }
      >
        <Typography>{profile.fullName || "—"}</Typography>
      </Row>
      <FormDialog
        open={open}
        title={tr("ProfilePage.zminyty_imia")}
        submitLabel={tr("ProfilePage.zberehty")}
        busy={saving}
        disabled={!name.trim() || name.trim() === profile.fullName}
        onClose={() => setOpen(false)}
        onReset={() => setName("")}
        onSubmit={submit}
      >
        <TextField
          size="small"
          label={label}
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
        />
      </FormDialog>
    </>
  );
};

const EmailRow = ({ profile }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const path = `users/${profile.userId}/email-change`;
  const [pending, setPending] = useState(null);
  const [notDelivered, setNotDelivered] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const label = tr("ProfilePage.poshta");

  const load = useCallback(() => {
    dataProvider
      .getResource(path)
      .then((data) => {
        setPending(data?.pendingEmail ? data : null);
        setNotDelivered(Boolean(data?.notDelivered));
      })
      .catch(() => {});
  }, [dataProvider, path]);

  useEffect(() => {
    load();
    // Посилання з листа відкривають в іншій вкладці: повернувшись, бачимо новий стан.
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const send = async (method, url, body) => {
    setBusy(true);
    setError("");
    const result = await dataProvider.sendJson(method, url, body);
    setBusy(false);
    if (!result.ok) {
      setError(result.message || tr("ProfilePage.ne_vdalosia_zberehty"));
      return null;
    }
    return result;
  };

  const sent = (result) => {
    setPending(result.data);
    setNotDelivered(Boolean(result.data.notDelivered));
    if (result.data.notDelivered) notify(tr("ProfilePage.lyst_ne_nadislano"), { type: "warning" });
    else notify(tr("ProfilePage.lyst_nadislano", { email: result.data.pendingEmail }), { type: "success" });
  };

  const submit = async (event) => {
    event.preventDefault();
    const result = await send("POST", path, { newEmail: email.trim(), currentPassword: password });
    if (!result) return;
    setOpen(false);
    sent(result);
  };

  const reset = () => {
    setEmail("");
    setPassword("");
    setError("");
  };

  return (
    <Box>
      <Row
        label={label}
        action={
          <ChangeButton
            label={label}
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          />
        }
      >
        <Typography>{profile.email || tr("ProfilePage.poshty_nemaie")}</Typography>
      </Row>

      <Stack spacing={1} sx={{ "&:not(:empty)": { pb: 1.5 } }}>
        {notDelivered && <Alert severity="warning">{tr("ProfilePage.lysty_v_zhurnali")}</Alert>}

        {pending && (
          <Alert severity="info">
            <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
              {tr("ProfilePage.ochikuie_pidtverdzhennia", { email: pending.pendingEmail })}
            </Typography>
            <Typography variant="body2">
              {tr("ProfilePage.vidkryite_lyst", {
                until: new Date(pending.expiresAt).toLocaleTimeString(dateLocale(), {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              })}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                disabled={busy}
                onClick={async () => {
                  const result = await send("POST", `${path}/resend`);
                  if (result) sent(result);
                }}
              >
                {tr("ProfilePage.nadislaty_shche_raz")}
              </Button>
              <Button
                size="small"
                color="inherit"
                disabled={busy}
                onClick={async () => {
                  if (!(await send("DELETE", path))) return;
                  setPending(null);
                  notify(tr("ProfilePage.zminu_skasovano"), { type: "info" });
                }}
              >
                {tr("ProfilePage.skasuvaty_zminu")}
              </Button>
            </Stack>
          </Alert>
        )}

        {error && !open && <Alert severity="error">{error}</Alert>}
      </Stack>

      <FormDialog
        open={open}
        title={tr("ProfilePage.zminyty_poshtu")}
        submitLabel={tr("ProfilePage.nadislaty_lyst")}
        busy={busy}
        disabled={!email.trim() || !password}
        onClose={() => setOpen(false)}
        onReset={reset}
        onSubmit={submit}
      >
        {error && <Alert severity="error">{error}</Alert>}
        <UsernameField value={profile.email} />
        <TextField
          size="small"
          type="email"
          name="new-email"
          autoComplete="off"
          required
          fullWidth
          label={tr("ProfilePage.nova_poshta")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          size="small"
          type="password"
          name="current-password"
          autoComplete="current-password"
          required
          fullWidth
          label={tr("ProfilePage.potochnyi_parol")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </FormDialog>
    </Box>
  );
};

const PasswordRow = ({ profile, onChanged }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const empty = { current: "", next: "", repeat: "" };
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(empty);
  // Помилка під полем (field) чи від сервера (без поля).
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const label = tr("ProfilePage.parol_riadok");
  const field = (key) => ({
    value: values[key],
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
    error: error?.field === key,
    helperText: error?.field === key ? error.text : undefined,
    type: "password",
    size: "small",
    required: true,
    fullWidth: true,
  });
  const reset = () => {
    setValues(empty);
    setError(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!isStrongPassword(values.next))
      return setError({ field: "next", text: tr("ProfilePage.parol_maie_mistyty_shchonaimenshe") });
    if (values.next !== values.repeat)
      return setError({ field: "repeat", text: tr("ProfilePage.novyi_parol_i_pidtverdzhennia") });
    setError(null);
    setSaving(true);
    const result = await dataProvider.sendJson("PATCH", `users/${profile.userId}/change-password`, {
      currentPassword: values.current,
      newPassword: values.next,
    });
    setSaving(false);
    if (!result.ok) return setError({ text: result.message || tr("ProfilePage.ne_vdalosia_zminyty_parol") });
    setOpen(false);
    notify(tr("ProfilePage.parol_zmineno"), { type: "success" });
    onChanged();
  };

  return (
    <>
      <Row label={label} action={<ChangeButton label={label} onClick={() => setOpen(true)} />}>
        <Typography aria-hidden sx={{ letterSpacing: 2 }}>
          ••••••••
        </Typography>
      </Row>
      <FormDialog
        open={open}
        title={tr("ProfilePage.zminyty_parol")}
        submitLabel={tr("ProfilePage.zminyty_parol")}
        busy={saving}
        disabled={!values.current || !values.next || !values.repeat}
        onClose={() => setOpen(false)}
        onReset={reset}
        onSubmit={submit}
      >
        {error && !error.field && <Alert severity="error">{error.text}</Alert>}
        <UsernameField value={profile.email} />
        <TextField
          name="current-password"
          autoComplete="current-password"
          label={tr("ProfilePage.potochnyi_parol")}
          {...field("current")}
        />
        <TextField
          name="new-password"
          autoComplete="new-password"
          label={tr("ProfilePage.novyi_parol")}
          {...field("next")}
        />
        <TextField
          name="repeat-password"
          autoComplete="new-password"
          label={tr("ProfilePage.povtorit_novyi_parol")}
          {...field("repeat")}
        />
      </FormDialog>
    </>
  );
};

const AppearanceSection = () => {
  const translate = useTranslate();
  const { company, change, changeCompany, isOwner } = useLanguageSettings();
  const select = (label, value, onChange) => (
    <TextField
      select
      size="small"
      sx={{ width: 220, maxWidth: "100%" }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{ select: { SelectDisplayProps: { "aria-label": label } } }}
    >
      {languageOptions()}
    </TextField>
  );
  const language = tr("profile.language");

  return (
    <Section title={tr("ProfilePage.vyhliad_i_mova")} hint={translate("toolsnap.theme.hint")}>
      <Row label={language}>{select(language, currentLanguage(), change)}</Row>
      {isOwner && (
        <Row label={tr("profile.company_language")}>
          {select(tr("profile.company_language"), company, changeCompany)}
        </Row>
      )}
      <Row label={translate("toolsnap.theme.mode")}>
        <ModeToggle fullWidth={false} />
      </Row>
      <Row label={translate("toolsnap.theme.accent")}>
        <AccentPicker sx={{ p: 0.5 }} />
      </Row>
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
    dataProvider
      .getResource("auth/profile")
      .then((data) => {
        setFailed(false);
        setProfile(data);
      })
      .catch(() => setFailed(true));
  }, [dataProvider]);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const saved = (fullName) => {
    setProfile((current) => ({ ...current, fullName }));
    const info = tokenManager.getUserInfo();
    // У показі перейменували вигадану людину: ім'я розробника лишається його власним.
    if (info && !showcaseUser()) tokenManager.setUserInfo({ ...info, fullName });
    refetch?.();
  };

  if (!profile) {
    return failed ? (
      <Alert severity="error" sx={{ m: 2 }}>
        {tr("ProfilePage.ne_vdalosia_zavantazhyty")}
      </Alert>
    ) : (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Stack spacing={2} sx={{ py: 2, width: "100%", maxWidth: 800, mx: "auto", boxSizing: "border-box" }}>
      <Title title={tr("Layout.mii_profil")} />

      <Card>
        <CardContent
          sx={{
            p: 3,
            "&:last-child": { pb: 3 },
            display: "flex",
            flexWrap: "wrap",
            gap: { xs: 2, sm: 3 },
            alignItems: "center",
          }}
        >
          <Photo />
          <Stack spacing={0.75} alignItems="flex-start" sx={{ minWidth: 0, flex: "1 1 140px" }}>
            <Typography variant="h6" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
              {profile.fullName}
            </Typography>
            <Chip
              color="primary"
              size="small"
              label={roleLabel(profile.role)}
              aria-label={`${tr("ProfilePage.rol")}: ${roleLabel(profile.role)}`}
            />
            {profile.email && (
              <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                {profile.email}
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Section title={tr("ProfilePage.oblikovyi_zapys")}>
        <NameRow profile={profile} onSaved={saved} />
        <EmailRow key={passwordVersion} profile={profile} />
        <PasswordRow profile={profile} onChanged={() => setPasswordVersion((v) => v + 1)} />
      </Section>

      <AppearanceSection />
    </Stack>
  );
};
