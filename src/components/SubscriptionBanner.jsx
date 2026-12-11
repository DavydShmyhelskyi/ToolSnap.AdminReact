import { useDataProvider, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "@mui/material";
import { formatMoment } from "../utils/datetime";
import { isAppDeveloper, isOwner } from "../utils/roles";

// Стан підписки показуємо лише коли щось потребує уваги. Сервер сам блокує зміни
// після додаткового місяця (402), тут лише пояснення. Оплатити може лише замовник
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
        Підписку не оплачено: панель працює лише для перегляду. Дані збережено.{" "}
        {owner
          ? "Оплатіть підписку в мобільному застосунку, щоб знову додавати працівників і вносити зміни."
          : "Щоб знову додавати працівників і вносити зміни, зверніться до замовника: оплатити може лише він."}
      </Alert>
    );
  }

  if (data.state === "grace") {
    return (
      <Alert severity="warning" sx={{ mb: 2 }}>
        Підписка закінчилась. Усе працює до {formatMoment(data.restrictedFrom)}, далі доступ
        буде обмежено.{" "}
        {owner ? "Оплатіть у мобільному застосунку." : "Нагадайте замовнику про оплату."}
      </Alert>
    );
  }

  const days = data.activeUntil
    ? Math.floor((new Date(data.activeUntil) - new Date()) / 86_400_000)
    : null;
  if (data.state === "active" && days !== null && days <= 7) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        Підписка діє до {formatMoment(data.activeUntil)}.{" "}
        {owner ? "Продовжіть її в мобільному застосунку." : "Продовжити її може замовник у застосунку."}
      </Alert>
    );
  }

  return null;
};
