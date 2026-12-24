import { useDataProvider, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "@mui/material";
import { formatMoment } from "../utils/datetime";
import { isAppDeveloper, isOwner } from "../utils/roles";
import { tr } from "../i18n";

// Стан підписки показуємо лише коли щось потребує уваги. Сервер сам блокує зміни
// після додаткового місяця (402), тут лише пояснення. Оплатити може лише власник компанії
// (власник) у застосунку, тому адміністратору радимо звернутися до нього.
export const SubscriptionBanner = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const owner = isOwner(permissions);
  const { data } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => dataProvider.getResource("subscription"),
    staleTime: 5 * 60_000,
    // Розробник застосунку не належить жодній компанії-клієнту: підписки в нього немає (сервер — 403).
    enabled: Boolean(permissions) && !isAppDeveloper(permissions),
  });

  if (!data) return null;

  if (data.state === "restricted") {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {tr("SubscriptionBanner.pidpysku_ne_oplacheno_panel")}{" "}
        {owner
          ? tr("SubscriptionBanner.oplatit_pidpysku_v_mobilnomu")
          : tr("SubscriptionBanner.shchob_znovu_dodavaty_pratsivnykiv")}
      </Alert>
    );
  }

  if (data.state === "grace") {
    return (
      <Alert severity="warning" sx={{ mb: 2 }}>
        {tr("SubscriptionBanner.pidpyska_zakinchylas_use_pratsiuie")} {formatMoment(data.restrictedFrom)}
        {tr("SubscriptionBanner.dali_dostup_bude_obmezheno")}{" "}
        {owner
          ? tr("SubscriptionBanner.oplatit_u_mobilnomu_zastosunku")
          : tr("SubscriptionBanner.nahadaite_zamovnyku_pro_oplatu")}
      </Alert>
    );
  }

  const days = data.activeUntil ? Math.floor((new Date(data.activeUntil) - new Date()) / 86_400_000) : null;
  if (data.state === "active" && days !== null && days <= 7) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("SubscriptionBanner.pidpyska_diie_do")} {formatMoment(data.activeUntil)}.{" "}
        {owner
          ? tr("SubscriptionBanner.prodovzhit_ii_v_mobilnomu")
          : tr("SubscriptionBanner.prodovzhyty_ii_mozhe_zamovnyk")}
      </Alert>
    );
  }

  return null;
};
