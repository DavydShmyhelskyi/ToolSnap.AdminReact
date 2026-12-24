import { bellLabel } from "./bellLabel";
import { useState } from "react";
import { useStore } from "react-admin";
import { useNavigate } from "react-router-dom";
import { IconButton, ListItemText, Menu, MenuItem, Tooltip } from "@mui/material";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import { CountBadge } from "../../components/CountBadge";
import { useAttention } from "../../features/attention/useAttention";
import { VALUATIONS_RESOURCE } from "../../features/toolValuations/liabilityApi";
import { tr } from "../../i18n";

export const NotificationBell = () => {
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const [, setExpanded] = useStore(`${VALUATIONS_RESOURCE}.datagrid.expanded`, []);
  const { allowed, items: data, total, failed } = useAttention();

  if (!allowed) return null;

  const open = (item) => {
    setAnchor(null);
    if (item.kind === "page") {
      navigate(item.path);
      return;
    }
    const id = item.id;
    setExpanded([id]);
    const filter = encodeURIComponent(JSON.stringify({ needsAttention: true }));
    navigate(`/tool-valuations?filter=${filter}`);
  };

  // Скрінрідер чує кількість, а не лише «Сповіщення» (docs/ui-ux.md, В10).
  const label = bellLabel(total);

  return (
    <>
      <Tooltip title={label}>
        <IconButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ color: "#ffffff" }} aria-label={label}>
          <CountBadge count={total}>
            <NotificationsRoundedIcon />
          </CountBadge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { maxWidth: 360, maxHeight: 420 } } }}
      >
        {failed && (
          <MenuItem disabled sx={{ whiteSpace: "normal" }}>
            {tr("overview.failed")}
          </MenuItem>
        )}
        {data.length === 0 && !failed && (
          <MenuItem disabled>{tr("NotificationBell.novykh_spovishchen_nemaie")}</MenuItem>
        )}
        {data.map((item) => (
          <MenuItem key={item.id} onClick={() => open(item)} sx={{ whiteSpace: "normal" }}>
            <ListItemText primary={item.title} secondary={item.text} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
