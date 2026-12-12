import { bellLabel } from "./bellLabel";
import { useState } from "react";
import { useDataProvider, usePermissions, useStore } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Badge, IconButton, ListItemText, Menu, MenuItem, Tooltip } from "@mui/material";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import { hasAccess } from "../../utils/roles";
import { VALUATIONS_RESOURCE } from "../../features/toolValuations/liabilityApi";
import { tr } from "../../i18n";

// Раз на дві хвилини й лише поки вкладка відкрита; при поверненні на вкладку
// дані оновлюються одразу.
const REFRESH_MS = 120_000;

// Те, що чекає на адміністратора: квитанції, непідтверджені пошкодження та
// дії з телефонів, що не пройшли. Сервер віддає лише потрібні записи.
const loadNotifications = async (dataProvider) => {
  const [liabilities, problems] = await Promise.all([
    dataProvider.getResource(`${VALUATIONS_RESOURCE}/attention`),
    dataProvider.getResource("sync/problems"),
  ]);

  const items = liabilities.map(({ liability: l, userName }) => ({
    id: l.id,
    kind: "liability",
    at: l.hasPendingClaim ? l.claim.submittedAt : (l.assignedAt ?? l.createdAt),
    title: l.hasPendingClaim ? tr("NotificationBell.zaiavka_pro_vidshkoduvannia") : tr("NotificationBell.poshkodzhennia_ochikuie_pidtverdzhennia"),
    text: [userName ?? "—", l.hasPendingClaim ? `${l.compensationAmount} ₴` : l.damageNote]
      .filter(Boolean)
      .join(" · "),
  }));

  if (problems.length > 0) {
    items.push({
      id: "sync-problems",
      kind: "problems",
      at: problems[0].receivedAt,
      title: tr("NotificationBell.dii_z_telefoniv_ne"),
      text: tr("NotificationBell.potrebuiut_perehliadu", { length: problems.length }),
    });
  }

  return items.sort((a, b) => b.at.localeCompare(a.at));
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
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  if (!allowed) return null;

  const open = (item) => {
    setAnchor(null);
    if (item.kind === "problems") {
      navigate("/sync-problems");
      return;
    }
    const id = item.id;
    setExpanded([id]);
    const filter = encodeURIComponent(JSON.stringify({ needsAttention: true }));
    navigate(`/tool-valuations?filter=${filter}`);
  };

  // Скрінрідер чує кількість, а не лише «Сповіщення» (docs/ui-ux.md, В10).
  const label = bellLabel(data.length);

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ color: "#ffffff" }}
          aria-label={label}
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
        {data.length === 0 && <MenuItem disabled>{tr("NotificationBell.novykh_spovishchen_nemaie")}</MenuItem>}
        {data.map((item) => (
          <MenuItem key={item.id} onClick={() => open(item)} sx={{ whiteSpace: "normal" }}>
            <ListItemText primary={item.title} secondary={item.text} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
