import { useDataProvider, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { hasAccess, isAppDeveloper } from "../../utils/roles";
import { VALUATIONS_RESOURCE } from "../toolValuations/liabilityApi";
import { tr } from "../../i18n";
import { formatMoney } from "../../utils/datetime";

// Раз на дві хвилини й лише поки вкладка відкрита; при поверненні на вкладку — одразу.
const REFRESH_MS = 120_000;

const FLAG_PAGES = {
  tool_assignment: ["/tool-assignments", "attention.flags_checkouts"],
  tool_transfer: ["/tool-transfers", "attention.flags_transfers"],
  vehicle_assignment: ["/vehicle-assignments", "attention.flags_vehicle_assignments"],
  vehicle_transfer: ["/vehicle-transfers", "attention.flags_vehicle_transfers"],
};

// Одне джерело для лічильників меню, дзвіночка й рядка «Потребує уваги» на «Огляді».
const load = async (dataProvider) => {
  let failed = false;
  const get = async (path) => {
    try {
      const data = await dataProvider.getResource(path);
      return Array.isArray(data) ? data : [];
    } catch {
      // Один недоступний розділ не повинен ховати решту, але й «нічого не чекає» тоді не скажемо.
      failed = true;
      return [];
    }
  };
  const [liabilities, problems, flags, fuel, overdue, reports, checks] = await Promise.all([
    get(`${VALUATIONS_RESOURCE}/attention`),
    get("sync/problems"),
    get("attention-flags?open=true"),
    get("fuel-logs/pending"),
    get("overdue-report"),
    get("damage-reports"),
    get("photo-checks?open=true"),
  ]);

  const items = liabilities.map(({ liability: l, userName }) => ({
    id: l.id,
    kind: "liability",
    path: "/tool-valuations",
    count: 1,
    at: l.hasPendingClaim ? l.claim.submittedAt : (l.assignedAt ?? l.createdAt),
    title: l.hasPendingClaim
      ? tr("NotificationBell.zaiavka_pro_vidshkoduvannia")
      : tr("NotificationBell.poshkodzhennia_ochikuie_pidtverdzhennia"),
    text: [userName ?? "—", l.hasPendingClaim ? formatMoney(l.compensationAmount) : l.damageNote]
      .filter(Boolean)
      .join(" · "),
  }));

  const group = (path, rows, title, at) => {
    if (rows.length === 0) return;
    items.push({
      id: path,
      kind: "page",
      path,
      count: rows.length,
      at: at ?? "",
      title,
      text: tr("NotificationBell.potrebuiut_perehliadu", { length: rows.length }),
    });
  };

  group("/sync-problems", problems, tr("NotificationBell.dii_z_telefoniv_ne"), problems[0]?.receivedAt);
  for (const [subject, [path, title]] of Object.entries(FLAG_PAGES)) {
    const rows = [...new Set(flags.filter((f) => f.subjectType === subject).map((f) => f.subjectId))];
    group(path, rows, tr(title), flags.find((f) => f.subjectType === subject)?.createdAt);
  }
  const fresh = reports.filter((r) => r.status === "new");
  group("/damage-reports", fresh, tr("damage.new_reports"), fresh[0]?.reportedAt);
  group("/photo-checks", checks, tr("photoCheck.new"), checks[0]?.createdAt);
  group("/fuel-logs", fuel, tr("attention.fuel"), fuel[0]?.fueledAt);
  group("/overdue-report", overdue, tr("attention.overdue"));

  return { items: items.sort((a, b) => b.at.localeCompare(a.at)), failed };
};

// Розробникові — лише нові запити компаній.
const loadRequests = async (dataProvider) => {
  const rows = await dataProvider.getResource("developer/requests");
  const fresh = (Array.isArray(rows) ? rows : []).filter((r) => r.status === "new");
  const items =
    fresh.length === 0
      ? []
      : [
          {
            id: "requests",
            kind: "page",
            path: "/requests",
            count: fresh.length,
            at: fresh[0].createdAt,
            title: tr("requests.title"),
            text: tr("NotificationBell.potrebuiut_perehliadu", { length: fresh.length }),
          },
        ];
  return { items, failed: false };
};

export const useAttention = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const developer = isAppDeveloper(permissions);
  const allowed = developer || hasAccess(permissions, "reports");
  // useRefresh() після дій над записом оновлює й цей запит.
  const {
    data: answer,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["attention"],
    queryFn: () => (developer ? loadRequests(dataProvider) : load(dataProvider)),
    enabled: allowed,
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  const data = answer?.items ?? [];
  const counts = {};
  for (const item of data) counts[item.path] = (counts[item.path] ?? 0) + item.count;
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return {
    allowed,
    items: data,
    counts,
    total,
    loading: allowed && isPending,
    failed: isError || Boolean(answer?.failed),
  };
};
