import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  Fade,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import AssignmentReturnedRoundedIcon from "@mui/icons-material/AssignmentReturnedRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import LocalGasStationRoundedIcon from "@mui/icons-material/LocalGasStationRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useTranslate } from "react-admin";
import { AuthImage } from "../AuthImage";
import { tr } from "../../i18n";
import { formatMoment } from "../../utils/datetime";

/** Спільна висота нижніх панелей: історія й карта мають бути однакові. */
export const TRACE_PANEL_HEIGHT = 560;

const EVENT_ICONS = {
  issue: <LoginRoundedIcon fontSize="small" />,
  return: <AssignmentReturnedRoundedIcon fontSize="small" />,
  transfer: <SwapHorizRoundedIcon fontSize="small" />,
  maintenance: <BuildCircleRoundedIcon fontSize="small" />,
  fuel: <LocalGasStationRoundedIcon fontSize="small" />,
  coupling: <LinkRoundedIcon fontSize="small" />,
};

const EVENT_COLORS = {
  issue: "warning.main",
  return: "success.main",
  transfer: "info.main",
  maintenance: "secondary.main",
  fuel: "info.main",
  coupling: "text.secondary",
};

/**
 * Три зв'язані зони екрана деталей: шапка (характеристики + фото події),
 * історія (клікабельні записи) і карта. Вибір запису оновлює і карту, і фото.
 *
 * Панель фото живе всередині шапки (див. ToolShow/VehicleShow) — там
 * праворуч від характеристик лишалась порожня зона. Тому нижній ряд —
 * лише історія та карта, без осиротілого третього стовпця.
 */
export const TraceLayout = ({ header, map, history }) => (
  <Box sx={{ display: "grid", gap: 2 }}>
    {header}

    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", lg: "minmax(320px, 380px) minmax(0, 1fr)" },
        alignItems: "stretch",
      }}
    >
      {history}
      {map}
    </Box>
  </Box>
);

// Клікабельна історія використання: видачі, повернення, передачі, ТО тощо.
export const HistoryTimeline = ({ events, selectedKey, onSelect, title, maxHeight = TRACE_PANEL_HEIGHT }) => {
  const translate = useTranslate();

  return (
    // Картка не може рости вище за maxHeight: довгий журнал інакше
    // розтягував сторінку й зсував бічне меню. Прокрутка — всередині списку.
    <Card sx={{ display: "flex", flexDirection: "column", maxHeight }}>
      <CardContent sx={{ pb: 0, flexShrink: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {title ?? translate("toolsnap.trace.history")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {translate("toolsnap.trace.historyHint")}
        </Typography>
      </CardContent>

      {events.length === 0 ? (
        <CardContent>
          <Typography variant="body2" color="text.secondary">
            {translate("toolsnap.trace.noHistory")}
          </Typography>
        </CardContent>
      ) : (
        <List component="div" dense sx={{ flex: 1, minHeight: 0, overflowY: "auto", mt: 1 }}>
          {events.map((event) => {
            const selected = event.key === selectedKey;

            return (
              <ListItemButton
                key={event.key}
                selected={selected}
                onClick={() => onSelect(event.key)}
                sx={{
                  borderLeft: 3,
                  borderColor: selected ? "primary.main" : "transparent",
                  alignItems: "flex-start",
                  py: 1,
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, mt: 0.25, color: EVENT_COLORS[event.kind] }}>
                  {EVENT_ICONS[event.kind]}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {event.label}
                      </Typography>
                      {event.hasPoint ? (
                        <PlaceRoundedIcon sx={{ fontSize: 14, color: "success.main" }} />
                      ) : (
                        <PlaceRoundedIcon sx={{ fontSize: 14, color: "text.disabled" }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="caption" color="text.secondary" component="span">
                        {formatMoment(event.at)}
                      </Typography>
                      {event.meta && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          component="span"
                          sx={{ display: "block" }}
                        >
                          {event.meta}
                        </Typography>
                      )}
                    </>
                  }
                />
              </ListItemButton>
            );
          })}
        </List>
      )}
    </Card>
  );
};

/**
 * Панель фото події: фото для детекції (інструмент) або фото одиниці
 * техніки. Якщо прив'язаного фото немає — охайний порожній стан.
 */
export const TracePhotoPanel = ({ path, mode = "json", caption, emptyText, title, embedded = false }) => {
  const translate = useTranslate();
  const [count, setCount] = useState(0);
  const [opened, setOpened] = useState(null);

  // Новий шлях = нова подія: скидаємо стан галереї.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setCount(0);
    setOpened(null);
  }

  // Перше фото завантажується завжди: з нього дізнаємось, скільки їх усього.
  const thumbnails = Array.from({ length: Math.max(1, count) }, (_, index) => index);

  // embedded — панель вбудована в чужу картку (шапку), тож власну обгортку
  // Card не малюємо, інакше вийшла б картка в картці.
  const Wrapper = embedded ? Box : Card;
  const Body = embedded ? Box : CardContent;

  return (
    <>
      <Wrapper sx={embedded ? { minWidth: 0 } : undefined}>
        <Body>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {title ?? translate("toolsnap.trace.detectionPhoto")}
          </Typography>

          {caption && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {caption}
            </Typography>
          )}

          <Divider sx={{ my: 1.5 }} />

          {/* Дрібні прев'ю; клік відкриває збільшене фото. Поки події не вибрано, досить підказки вище. */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {path &&
              thumbnails.map((index) => (
                <Box
                  key={index}
                  onClick={() => count > 0 && setOpened(index)}
                  // Мініатюра відкривається й з клавіатури.
                  role={count > 0 ? "button" : undefined}
                  tabIndex={count > 0 ? 0 : undefined}
                  aria-label={count > 0 ? tr("damage.open_photo", { index: index + 1 }) : undefined}
                  onKeyDown={(event) => {
                    if (count > 0 && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      setOpened(index);
                    }
                  }}
                  sx={{
                    width: 76,
                    cursor: count > 0 ? "zoom-in" : "default",
                    borderRadius: 1,
                    overflow: "hidden",
                    border: 1,
                    borderColor: "divider",
                    transition: "transform 160ms ease, border-color 160ms ease",
                    "&:hover":
                      count > 0 ? { transform: "scale(1.05)", borderColor: "primary.main" } : undefined,
                  }}
                >
                  <AuthImage
                    path={path}
                    mode={mode}
                    index={index}
                    height={76}
                    radius={0}
                    emptyLabel={emptyText ?? translate("toolsnap.trace.noPhoto")}
                    onLoaded={index === 0 ? setCount : undefined}
                  />
                </Box>
              ))}
          </Box>

          {count > 1 && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
              {translate("toolsnap.trace.photoCount", { count })}
            </Typography>
          )}
        </Body>
      </Wrapper>

      <Dialog
        open={opened !== null}
        onClose={() => setOpened(null)}
        maxWidth="md"
        fullWidth
        slots={{ transition: Fade }}
        // Назва для скрінрідера: роль dialog має саме «папір» діалогу.
        slotProps={{ paper: { "aria-label": title ?? translate("toolsnap.trace.detectionPhoto") } }}
      >
        <DialogContent sx={{ position: "relative", p: 1, bgcolor: "background.default" }}>
          <IconButton
            onClick={() => setOpened(null)}
            aria-label={translate("toolsnap.trace.closePhoto")}
            size="small"
            sx={{ position: "absolute", right: 8, top: 8, zIndex: 1, bgcolor: "background.paper" }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>

          {opened !== null && (
            <AuthImage
              path={path}
              mode={mode}
              index={opened}
              height="70vh"
              fit="contain"
              emptyLabel={emptyText ?? translate("toolsnap.trace.noPhoto")}
            />
          )}

          {count > 1 && opened !== null && (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mt: 1 }}>
              <IconButton
                size="small"
                aria-label={translate("toolsnap.trace.previousPhoto")}
                disabled={opened === 0}
                onClick={() => setOpened((i) => Math.max(0, i - 1))}
              >
                <ChevronLeftRoundedIcon fontSize="small" />
              </IconButton>
              <Chip size="small" label={`${opened + 1}/${count}`} />
              <IconButton
                size="small"
                aria-label={translate("toolsnap.trace.nextPhoto")}
                disabled={opened >= count - 1}
                onClick={() => setOpened((i) => Math.min(count - 1, i + 1))}
              >
                <ChevronRightRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

// Плитка показника для шапки екрана деталей.
export const TraceMetric = ({ label, value, color = "text.primary" }) => (
  <Box sx={{ display: "grid", gap: 0.25, minWidth: 110 }}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="h6" sx={{ fontWeight: 800, color }}>
      {value}
    </Typography>
  </Box>
);
