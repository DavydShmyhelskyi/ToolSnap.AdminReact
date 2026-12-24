import {
  Box,
  ButtonBase,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { useTranslate } from "react-admin";
import { useThemeSettings } from "../theme/themeSettingsContext";

// Перемикач режиму й кружки акценту окремо: сторінка профілю ставить їх у свої рядки.
export const ModeToggle = ({ sx, fullWidth = true }) => {
  const translate = useTranslate();
  const { mode, setMode } = useThemeSettings();

  return (
    <ToggleButtonGroup
      value={mode}
      exclusive
      size="small"
      fullWidth={fullWidth}
      onChange={(_event, value) => value && setMode(value)}
      sx={sx}
    >
      <ToggleButton value="light">
        <LightModeRoundedIcon fontSize="small" sx={{ mr: 0.75 }} />
        {translate("toolsnap.theme.light")}
      </ToggleButton>
      <ToggleButton value="dark">
        <DarkModeRoundedIcon fontSize="small" sx={{ mr: 0.75 }} />
        {translate("toolsnap.theme.dark")}
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export const AccentPicker = ({ sx }) => {
  const { accent, accents, setAccent } = useThemeSettings();

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, ...sx }}>
      {accents.map((tone) => (
        <Tooltip key={tone.key} title={tone.label}>
          <ButtonBase
            aria-label={tone.label}
            aria-pressed={accent === tone.key}
            onClick={() => setAccent(tone.key)}
            sx={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              color: "#ffffff",
              background: `linear-gradient(135deg, ${tone.main} 0%, ${tone.secondary.main} 100%)`,
              outline: accent === tone.key ? "3px solid" : "1px solid",
              outlineColor: accent === tone.key ? "text.primary" : "divider",
              outlineOffset: 2,
              transition: "transform 160ms ease, outline-color 160ms ease",
              "&:hover": { transform: "scale(1.12)" },
            }}
          >
            {accent === tone.key && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
          </ButtonBase>
        </Tooltip>
      ))}
    </Box>
  );
};

// Світла чи темна тема й колір акценту (меню в шапці та сторінка профілю).
export const ThemeChoices = () => {
  const translate = useTranslate();
  return (
    <Box>
      <Typography variant="overline" sx={{ fontWeight: 700, color: "text.secondary" }}>
        {translate("toolsnap.theme.mode")}
      </Typography>

      <ModeToggle sx={{ mt: 0.5, mb: 1.5 }} />

      <Divider sx={{ mb: 1.5 }} />

      <Typography variant="overline" sx={{ fontWeight: 700, color: "text.secondary" }}>
        {translate("toolsnap.theme.accent")}
      </Typography>

      <AccentPicker sx={{ mt: 1 }} />

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
        {translate("toolsnap.theme.hint")}
      </Typography>
    </Box>
  );
};
