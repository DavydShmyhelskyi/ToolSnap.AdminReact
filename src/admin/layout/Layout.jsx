import { Layout, UserMenu, Logout, AppBar, usePermissions } from "react-admin";
import { Box, Typography, Chip, IconButton, Tooltip } from "@mui/material";
import { CustomMenu } from "./Menu";
import PersonIcon from "@mui/icons-material/Person";
import { useNavigate } from "react-router-dom";
import { ROLE_LABELS } from "../../utils/roles";
import { ThemeSettingsButton } from "../../components/ThemeSettingsButton";

const CustomAppBar = () => {
  const navigate = useNavigate();
  const { permissions } = usePermissions();

  return (
    <AppBar>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          px: 1,
          width: "100%",
        }}
      >
        {/* Індикатор фарбується акцентом теми, щоб вибір кольору було видно
            вже в шапці. */}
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
        <Chip
          label={ROLE_LABELS[permissions] ?? "Облік інструменту"}
          size="small"
          sx={{
            bgcolor: "rgba(255,255,255,0.18)",
            color: "#ffffff",
            fontWeight: 600,
          }}
        />
        <Box sx={{ flexGrow: 1 }} />

        <ThemeSettingsButton />

        <Tooltip title="Мій профіль">
          <IconButton
            onClick={() => navigate('/profile')}
            sx={{
              color: "#ffffff",
              bgcolor: "rgba(255,255,255,0.1)",
              "&:hover": {
                bgcolor: "rgba(255,255,255,0.2)",
              },
            }}
          >
            <PersonIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </AppBar>
  );
};

export const MyLayout = (props) => (
  <Layout
    {...props}
    menu={CustomMenu}
    appBar={CustomAppBar}
    userMenu={<UserMenu><Logout /></UserMenu>}
  />
);
