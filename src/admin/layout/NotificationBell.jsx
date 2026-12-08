import { useState } from "react";
import { useDataProvider, usePermissions, useStore } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Badge, IconButton, ListItemText, Menu, MenuItem, Tooltip } from "@mui/material";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import { hasAccess } from "../../utils/roles";
import { VALUATIONS_RESOURCE } from "../../features/toolValuations/liabilityApi";

const REFRESH_MS = 30_000;

// Те, що чекає на адміністратора: квитанції та непідтверджені пошкодження.
const loadNotifications = async (dataProvider) => {
  const [liabilities, users] = await Promise.all([
    dataProvider.getResource(VALUATIONS_RESOURCE),
    dataProvider.getResource("users"),
  ]);
  const names = new Map(users.map((u) => [u.id, u.fullName]));

  return liabilities
    .filter((l) => l.hasPendingClaim || l.status === "DamageReported")
    .map((l) => ({
      id: l.id,
      at: l.hasPendingClaim ? l.claim.submittedAt : (l.assignedAt ?? l.createdAt),
      title: l.hasPendingClaim ? "Заявка про відшкодування" : "Пошкодження очікує підтвердження",
      text: [
        names.get(l.userId) ?? "—",
        l.hasPendingClaim ? `${l.compensationAmount} ₴` : l.damageNote,
      ]
        .filter(Boolean)
        .join(" · "),
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
};

export const NotificationBell = () => {
  const dataProvider = useDataProvider();
  const navigate = useNavigate();
  const { permissions } = usePermissions();
  const [anchor, setAnchor] = useState(null);
  const [, setExpanded] = useStore(`${VALUATIONS_RESOURCE}.datagrid.expanded`, []);

  const allowed = hasAccess(permissions, "reports");
  // useRefresh() після дій над записом оновлює й цей запит.
  const { data = [] } = useQuery({
    queryKey: ["liability-notifications"],
    queryFn: () => loadNotifications(dataProvider),
    enabled: allowed,
    refetchInterval: REFRESH_MS,
  });

  if (!allowed) return null;

  const open = (id) => {
    setAnchor(null);
    setExpanded([id]);
    const filter = encodeURIComponent(JSON.stringify({ needsAttention: true }));
    navigate(`/tool-valuations?filter=${filter}`);
  };

  return (
    <>
      <Tooltip title="Сповіщення">
        <IconButton
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ color: "#ffffff" }}
          aria-label="Сповіщення"
        >
          <Badge badgeContent={data.length} color="error">
            <NotificationsRoundedIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { maxWidth: 360, maxHeight: 420 } } }}
      >
        {data.length === 0 && <MenuItem disabled>Нових сповіщень немає</MenuItem>}
        {data.map((item) => (
          <MenuItem key={item.id} onClick={() => open(item.id)} sx={{ whiteSpace: "normal" }}>
            <ListItemText primary={item.title} secondary={item.text} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
