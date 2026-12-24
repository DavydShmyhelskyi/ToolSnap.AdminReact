import { useState } from "react";
import { Sidebar, useSidebarState } from "react-admin";
import { Box } from "@mui/material";
import { tokenManager } from "../../utils/tokenManager";
import { tr } from "../../i18n";
import { MENU_DEFAULT, MENU_MAX, MENU_MIN, clampWidth, readWidth, saveWidth } from "./menuWidth";

const STEP = 16;

// Межа меню: тягнуть мишею, стрілками з клавіатури; подвійний клік повертає типову ширину.
export const ResizeHandle = ({ width, onChange }) => {
  const [dragging, setDragging] = useState(false);
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key];
    if (!step && event.key !== "Home") return;
    event.preventDefault();
    onChange(step ? width + step : MENU_DEFAULT);
  };

  return (
    <Box
      role="separator"
      aria-orientation="vertical"
      aria-label={tr("menu.resize")}
      aria-valuenow={width}
      aria-valuemin={MENU_MIN}
      aria-valuemax={MENU_MAX}
      tabIndex={0}
      title={tr("menu.resize")}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onChange(MENU_DEFAULT)}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        setDragging(true);
      }}
      onPointerMove={(event) => dragging && onChange(event.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      sx={{
        position: "fixed",
        top: 48,
        bottom: 0,
        left: width - 6,
        width: 6,
        zIndex: 1,
        cursor: "col-resize",
        display: { xs: "none", sm: "block" },
        touchAction: "none",
        bgcolor: dragging ? "primary.light" : "transparent",
        "&:hover, &:focus-visible": { bgcolor: "primary.light", outline: "none" },
      }}
    />
  );
};

export const MenuSidebar = ({ children, ...props }) => {
  const [open] = useSidebarState();
  const userId = tokenManager.getUserInfo()?.id;
  const [width, setWidth] = useState(() => readWidth(userId));
  const change = (value) => {
    const next = clampWidth(value);
    setWidth(next);
    saveWidth(userId, next);
  };

  // Фіксований блок без явної ширини розтягувався за вмістом: довгі назви й лічильники
  // виходили за край меню.
  return (
    <Sidebar
      {...props}
      sx={
        open
          ? {
              "@media (min-width:600px)": {
                "& .MuiPaper-root": { width, transition: "none" },
                "& .RaSidebar-fixed": { width },
              },
            }
          : undefined
      }
    >
      {children}
      {open && <ResizeHandle width={width} onChange={change} />}
    </Sidebar>
  );
};
