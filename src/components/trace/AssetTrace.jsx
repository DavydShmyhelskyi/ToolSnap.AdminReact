import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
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
import { useTranslate } from "react-admin";
import { AuthImage } from "../AuthImage";
import { formatMoment } from "../../utils/datetime";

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
 * Три зв'язані зони екрана деталей: карта (реагує на вибір), історія
 * (клікабельні записи) і панель фото. Вибір запису оновлює і карту, і фото.
 */
export const TraceLayout = ({ header, map, history, photos }) => (
  <Box sx={{ display: "grid", gap: 2 }}>
    {header}

    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", lg: "minmax(320px, 380px) 1fr" },
        alignItems: "start",
      }}
    >
      {history}

      <Box sx={{ display: "grid", gap: 2, minWidth: 0 }}>
        {map}
        {photos}
      </Box>
    </Box>
  </Box>
);

// Клікабельна історія використання: видачі, повернення, передачі, ТО тощо.
export const HistoryTimeline = ({ events, selectedKey, onSelect, title }) => {
  const translate = useTranslate();

  return (
    <Card>
      <CardContent sx={{ pb: 0 }}>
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
        <List dense sx={{ maxHeight: 560, overflowY: "auto", mt: 1 }}>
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
export const TracePhotoPanel = ({ path, mode = "json", caption, emptyText, title }) => {
  const translate = useTranslate();
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);

  // Новий шлях = нова подія: скидаємо перегортання.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setIndex(0);
    setCount(0);
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, flexGrow: 1 }}>
            {title ?? translate("toolsnap.trace.detectionPhoto")}
          </Typography>

          {count > 1 && (
            <>
              <IconButton
                size="small"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeftRoundedIcon fontSize="small" />
              </IconButton>
              <Chip size="small" label={`${index + 1}/${count}`} />
              <IconButton
                size="small"
                disabled={index >= count - 1}
                onClick={() => setIndex((i) => i + 1)}
              >
                <ChevronRightRoundedIcon fontSize="small" />
              </IconButton>
            </>
          )}
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Fade in key={`${path}-${index}`} timeout={220}>
          <Box>
            <AuthImage
              path={path}
              mode={mode}
              index={index}
              height={260}
              emptyLabel={emptyText ?? translate("toolsnap.trace.noPhoto")}
              onLoaded={setCount}
            />
          </Box>
        </Fade>

        {caption && (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            {caption}
          </Typography>
        )}
      </CardContent>
    </Card>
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
