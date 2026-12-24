import { useDataProvider, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { isAppDeveloper } from "../../utils/roles";
import { tr } from "../../i18n";
import { MODULES } from "./moduleNames";

export { MODULES };

export const MODULE_INFO = {
  [MODULES.workTime]: {
    title: tr("useModules.robochyi_chas"),
    description: tr("useModules.pratsivnyky_pochynaiut_i_zakinchuiut"),
  },
  [MODULES.workReport]: {
    title: tr("useModules.fotozvit_pro_robotu"),
    description: tr("useModules.pratsivnyky_nadsylaiut_foto_i"),
  },
  [MODULES.toolRental]: {
    title: tr("useModules.orenda_instrumentu"),
    description: tr("useModules.kompaniia_zdaie_svii_instrument"),
  },
  [MODULES.cameraContours]: {
    title: tr("useModules.contours"),
    description: tr("useModules.contours_hint"),
  },
  [MODULES.toolQr]: {
    title: tr("useModules.qr"),
    description: tr("useModules.qr_hint"),
  },
};

export const MODULES_QUERY_KEY = ["company-modules"];

// Увімкнені модулі компанії. Поки список не прийшов, модулів немає — меню
// просто не показує їхніх пунктів.
export const useModules = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const query = useQuery({
    queryKey: MODULES_QUERY_KEY,
    queryFn: () => dataProvider.getResource("modules"),
    // Розробнику застосунку модулі компаній недоступні (сервер — 403).
    enabled: Boolean(permissions) && !isAppDeveloper(permissions),
    staleTime: 60_000,
  });

  const list = query.data ?? [];
  const enabled = new Set(list.filter((m) => m.enabled).map((m) => m.module));
  return { list, isEnabled: (module) => enabled.has(module), query };
};
