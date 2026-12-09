import { useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "@mui/material";
import { formatMoment } from "../utils/datetime";

// Стан підписки показуємо лише коли щось потребує уваги. Сервер сам блокує зміни
// після додаткового місяця (402), тут лише пояснення.
export const SubscriptionBanner = () => {
  const dataProvider = useDataProvider();
  const { data } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => dataProvider.getResource("subscription"),
    staleTime: 5 * 60_000,
  });

  if (!data) return null;

  if (data.state === "restricted") {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Підписку не оплачено: панель працює лише для перегляду. Дані збережено. Оплатіть
        підписку в мобільному застосунку, щоб знову додавати працівників і вносити зміни.
      </Alert>
    );
  }

  if (data.state === "grace") {
    return (
      <Alert severity="warning" sx={{ mb: 2 }}>
        Підписка закінчилась. Усе працює до {formatMoment(data.restrictedFrom)}, далі доступ
        буде обмежено. Оплатіть у мобільному застосунку.
      </Alert>
    );
  }

  const days = data.activeUntil
    ? Math.floor((new Date(data.activeUntil) - new Date()) / 86_400_000)
    : null;
  if (data.state === "active" && days !== null && days <= 7) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        Підписка діє до {formatMoment(data.activeUntil)}. Продовжіть її в мобільному застосунку.
      </Alert>
    );
  }

  return null;
};
