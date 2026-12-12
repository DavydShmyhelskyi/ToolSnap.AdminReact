import { forwardRef, useEffect, useState } from "react";
import {
  Layout,
  UserMenu,
  Logout,
  AppBar,
  TitlePortal,
  useLogout,
} from "react-admin";
import {
  Avatar,
  Box,
  Typography,
  IconButton,
  Tooltip,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { CustomMenu } from "./Menu";
import PersonIcon from "@mui/icons-material/Person";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import { useNavigate } from "react-router-dom";
import { ThemeSettingsButton } from "../../components/ThemeSettingsButton";
import { tokenManager } from "../../utils/tokenManager";
import { NotificationBell } from "./NotificationBell";
import { SubscriptionBanner } from "../../components/SubscriptionBanner";
import { API_URL } from "../../config";

/**
 * Кнопка профілю: показує аватарку користувача, якщо вона завантажена,
 * інакше — типову піктограму. Файл віддається лише з Bearer-токеном,
 * тому тягнемо його вручну й показуємо через blob-URL.
 */
const ProfileButton = () => {
  const navigate = useNavigate();
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    const load = async () => {
      const token = tokenManager.getAccessToken();
      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/auth/profile/photo`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // 404 — фото просто немає, лишаємо піктограму.
        if (!response.ok) return;

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) setPhotoUrl(objectUrl);
      } catch {
        // Немає звʼязку з API — теж лишаємо піктограму.
      }
    };

    load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <Tooltip title="Мій профіль">
      <IconButton
        onClick={() => navigate("/profile")}
        sx={{
          color: "#ffffff",
          bgcolor: "rgba(255,255,255,0.1)",
          p: photoUrl ? 0.25 : 1,
          "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
        }}
      >
        {photoUrl ? (
          <Avatar src={photoUrl} sx={{ width: 30, height: 30 }} />
        ) : (
          <PersonIcon />
        )}
      </IconButton>
    </Tooltip>
  );
};

/**
 * «Змінити користувача»: завершує поточну сесію й повертає на форму входу,
 * щоб зайти під іншим обліковим записом. Окремо від «Вийти» — щоб намір
 * читався з назви.
 */
const SwitchUserMenuItem = forwardRef((props, ref) => {
  const logout = useLogout();

  return (
    <MenuItem ref={ref} {...props} onClick={() => logout(null, "/login")}>
      <ListItemIcon sx={{ minWidth: 36 }}>
        <SwitchAccountRoundedIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>Змінити користувача</ListItemText>
    </MenuItem>
  );
});
SwitchUserMenuItem.displayName = "SwitchUserMenuItem";

const CustomAppBar = () => (
  // alwaysOn: інакше react-admin ховає шапку при скролі.
  <AppBar alwaysOn>
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        px: 1,
        width: "100%",
      }}
    >
      {/* Індикатор фарбується акцентом теми. */}
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: "secondary.main",
          boxShadow: (theme) => `0 0 0 4px ${theme.palette.secondary.main}40`,
        }}
      />
      <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.4 }}>
        ToolSnap
      </Typography>

      {/* Роль показуємо лише на екрані «Мій профіль» — у шапці вона
          щоразу займала місце, не несучи нової інформації. */}

      {/* Заголовок поточної сторінки (title у List/Edit/Show). */}
      <Box
        sx={{
          borderLeft: 1,
          borderColor: "rgba(255,255,255,0.3)",
          pl: 2,
          minWidth: 0,
          "& .RaTitle-title, & h6": { fontWeight: 700 },
        }}
      >
        <TitlePortal variant="h6" noWrap />
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* Кнопку вибору мови малює сам react-admin (AppBar показує
          LocalesMenuButton, коли локалей більше однієї), тому власної тут
          немає — інакше в шапці їх було б дві. */}
      <NotificationBell />
      <ThemeSettingsButton />
      <ProfileButton />
    </Box>
  </AppBar>
);

export const MyLayout = ({ children, ...props }) => (
  <Layout
    {...props}
    menu={CustomMenu}
    appBar={CustomAppBar}
    userMenu={
      <UserMenu>
        <SwitchUserMenuItem />
        <Logout />
      </UserMenu>
    }
  >
    <SubscriptionBanner />
    {children}
  </Layout>
);
