import { forwardRef, useEffect, useState } from "react";
import { Layout, UserMenu, Logout, AppBar, TitlePortal, useLogout } from "react-admin";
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
import { MenuSidebar } from "./MenuSidebar";
import PersonIcon from "@mui/icons-material/Person";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import { useNavigate } from "react-router-dom";
import { ThemeSettingsButton } from "../../components/ThemeSettingsButton";
import { ThemeSync } from "../../features/settings/ThemeSync";
import { developerCompany, leaveCompany } from "../../features/developer/company";
import Chip from "@mui/material/Chip";
import { tokenManager } from "../../utils/tokenManager";
import { NotificationBell } from "./NotificationBell";
import { SubscriptionBanner } from "../../components/SubscriptionBanner";
import { ShowcaseBanner } from "../../features/showcase/ShowcaseControls";
import { showcaseHeaders } from "../../features/showcase/showcase";
import { API_URL } from "../../config";
import { tr } from "../../i18n";
import { currentLanguage, setLanguage } from "../../i18n";
import { loadPreferences } from "../../i18n/preferences";

/**
 * Кнопка профілю: показує аватарку користувача, якщо вона завантажена,
 * інакше — типову піктограму. Файл віддається лише з Bearer-токеном,
 * тому тягнемо його вручну й показуємо через blob-URL.
 */
const ProfileButton = () => {
  const navigate = useNavigate();
  const [photoUrl, setPhotoUrl] = useState(null);

  const [version, setVersion] = useState(0);
  useEffect(() => {
    const changed = () => setVersion((v) => v + 1);
    window.addEventListener("toolsnap:photo", changed);
    return () => window.removeEventListener("toolsnap:photo", changed);
  }, []);

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    const load = async () => {
      try {
        const token = await tokenManager.ensureAccessToken();
        if (!token) return;

        const response = await fetch(`${API_URL}/auth/profile/photo`, {
          headers: { Authorization: `Bearer ${token}`, ...showcaseHeaders() },
        });

        // 404 — фото просто немає, лишаємо піктограму.
        if (!response.ok) return setPhotoUrl(null);

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) setPhotoUrl(objectUrl);
      } catch {
        // Немає звʼязку з API — теж лишаємо піктограму.
      }
    };

    load();

    // Мова з профілю: вибрана на іншому пристрої застосовується й тут.
    if (tokenManager.getUserInfo()) {
      loadPreferences().then((preferences) => {
        const language = preferences?.languageCode ?? preferences?.companyLanguageCode;
        if (!cancelled && language && language !== currentLanguage()) setLanguage(language);
      });
    }

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [version]);

  return (
    <Tooltip title={tr("Layout.mii_profil")}>
      <IconButton
        onClick={() => navigate("/profile")}
        sx={{
          color: "#ffffff",
          bgcolor: "rgba(255,255,255,0.1)",
          p: photoUrl ? 0.25 : 1,
          "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
        }}
      >
        {photoUrl ? <Avatar src={photoUrl} sx={{ width: 30, height: 30 }} /> : <PersonIcon />}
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
      <ListItemText>{tr("Layout.zminyty_korystuvacha")}</ListItemText>
    </MenuItem>
  );
});
SwitchUserMenuItem.displayName = "SwitchUserMenuItem";

// Розробник у чужій компанії: видно, чиї це дані, і як вийти.
const VisitingChip = () => {
  const company = developerCompany();
  return company ? (
    <Chip color="warning" label={tr("devaccess.visiting", { name: company.name })} onDelete={leaveCompany} />
  ) : null;
};

export const CustomAppBar = () => (
  // alwaysOn: інакше react-admin ховає шапку при скролі.
  // userMenu задається саме тут: Layout такого параметра в шапку не передає.
  <AppBar
    alwaysOn
    userMenu={
      <UserMenu>
        <SwitchUserMenuItem />
        <Logout />
      </UserMenu>
    }
    sx={(theme) => ({
      // Ім'я в кнопці користувача — в один рядок; у вузькому вікні лишається тільки значок.
      "& .RaUserMenu-userButton": { whiteSpace: "nowrap", flexShrink: 0 },
      // Телефон: лишаються меню, назва сторінки, сповіщення, профіль. Мова й тема є в профілі,
      // а сторінку оновлює сам браузер.
      [theme.breakpoints.down("sm")]: {
        "& .RaLoadingIndicator-loadedIcon, & .RaLoadingIndicator-loader, & .header-wide": { display: "none" },
      },
      [theme.breakpoints.down("lg")]: {
        "& .RaUserMenu-userButton": { fontSize: 0, minWidth: 0, px: 1, "& .MuiButton-startIcon": { m: 0 } },
      },
    })}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, sm: 2 },
        px: 1,
        // Займає лише вільне місце: з шириною 100% кнопки праворуч (мова, профіль із
        // «Вийти») виштовхувались за край вузького вікна.
        flex: "1 1 0",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      {/* Логотип: силует іконки застосунку. Білий: шапка темна в кожній темі й акценті. */}
      <Box
        aria-hidden
        className="header-wide"
        sx={{
          flexShrink: 0,
          width: 32,
          height: 32,
          backgroundColor: "#ffffff",
          mask: "url(/logo.png) center / contain no-repeat",
          WebkitMask: "url(/logo.png) center / contain no-repeat",
        }}
      />
      <ThemeSync />
      {/* На телефоні чип забирав би все місце в назви сторінки: там він над вмістом. */}
      <Box className="header-wide">
        <VisitingChip />
      </Box>
      <Typography
        variant="h6"
        sx={{ fontWeight: 800, letterSpacing: 0.4, display: { xs: "none", md: "block" } }}
      >
        ToolSnap
      </Typography>

      {/* Роль показуємо лише на екрані «Мій профіль» — у шапці вона
          щоразу займала місце, не несучи нової інформації. */}

      {/* Заголовок поточної сторінки (title у List/Edit/Show). */}
      <Box
        sx={{
          borderLeft: { xs: 0, sm: 1 },
          borderColor: { xs: "transparent", sm: "rgba(255,255,255,0.3)" },
          pl: { xs: 0, sm: 2 },
          minWidth: 0,
          "& .RaTitle-title, & h6": { fontWeight: 700 },
          "& h1 .RaConfigurable-root": { display: "inline" },
          // Телефон: довга назва — двома рядками, щоб її було видно всю.
          "& h1": {
            fontSize: { xs: "0.95rem", sm: "1.25rem" },
            lineHeight: { xs: 1.2, sm: 1.6 },
            whiteSpace: { xs: "normal", sm: "nowrap" },
          },
        }}
      >
        <TitlePortal variant="h6" component="h1" noWrap />
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* Кнопку вибору мови малює сам react-admin (AppBar показує
          LocalesMenuButton, коли локалей більше однієї), тому власної тут
          немає — інакше в шапці їх було б дві. */}
      <NotificationBell />
      <Box className="header-wide">
        <ThemeSettingsButton />
      </Box>
      <ProfileButton />
    </Box>
  </AppBar>
);

export const MyLayout = ({ children, ...props }) => (
  <Layout {...props} menu={CustomMenu} sidebar={MenuSidebar} appBar={CustomAppBar}>
    <Box sx={{ display: { sm: "none" }, "&:not(:empty)": { mt: 1 } }}>
      <VisitingChip />
    </Box>
    <ShowcaseBanner />
    <SubscriptionBanner />
    {children}
  </Layout>
);
