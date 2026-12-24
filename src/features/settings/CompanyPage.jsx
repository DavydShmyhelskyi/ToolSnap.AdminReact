import { Title, useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Card, CardContent, Typography } from "@mui/material";
import { LanguageCard } from "../translations/LanguageCard";
import { QueryState } from "../../components/QueryState";
import { dateLocale, tr } from "../../i18n";

// Налаштування компанії власника компанії: стан підписки й мова компанії.
export const CompanyPage = () => {
  const dataProvider = useDataProvider();
  const subscription = useQuery({
    queryKey: ["subscription"],
    queryFn: () => dataProvider.getResource("subscription"),
  });
  const until = subscription.data?.activeUntil;

  return (
    <Box
      sx={{
        py: 2,
        display: "grid",
        gap: 2,
        alignItems: "start",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
      }}
    >
      <Title title={tr("company.title")} />
      <Card>
        <CardContent>
          {subscription.data ? (
            <Typography>
              {until
                ? tr("company.paid_until", { date: new Date(until).toLocaleDateString(dateLocale()) })
                : tr("company.no_subscription")}
            </Typography>
          ) : (
            <QueryState query={subscription} sx={{ mb: 1 }} />
          )}
          <Typography variant="body2" color="text.secondary">
            {tr("company.pay_hint")}
          </Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <LanguageCard />
        </CardContent>
      </Card>
    </Box>
  );
};
