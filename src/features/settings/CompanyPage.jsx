import { Title, useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Card, CardContent, Typography } from "@mui/material";
import { LanguageCard } from "../translations/LanguageCard";
import { dateLocale, tr } from "../../i18n";

// Налаштування компанії замовника: стан підписки й мова компанії.
export const CompanyPage = () => {
  const dataProvider = useDataProvider();
  const subscription = useQuery({
    queryKey: ["subscription"],
    queryFn: () => dataProvider.getResource("subscription"),
  });
  const until = subscription.data?.activeUntil;

  return (
    <Box sx={{ p: 2, maxWidth: 700 }}>
      <Title title={tr("company.title")} />
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography>
            {until
              ? tr("company.paid_until", { date: new Date(until).toLocaleDateString(dateLocale()) })
              : tr("company.no_subscription")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {tr("company.pay_hint")}
          </Typography>
        </CardContent>
      </Card>
      <LanguageCard />
    </Box>
  );
};
