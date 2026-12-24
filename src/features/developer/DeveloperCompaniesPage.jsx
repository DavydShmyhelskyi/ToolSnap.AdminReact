import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import { enterCompany } from "./company";
import { QueryState } from "../../components/QueryState";
import { EmptyState } from "../../components/EmptyState";
import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import { tr } from "../../i18n";
import { formatMoment } from "../../utils/datetime";

// Розробник вводить одноразовий код і вибирає компанію; бачить лише видане.
export const DeveloperCompaniesPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [code, setCode] = useState("");
  const companies = useQuery({
    queryKey: ["developer-companies"],
    queryFn: () => dataProvider.getResource("developer/companies"),
  });

  const redeem = async (event) => {
    event.preventDefault();
    const result = await dataProvider.sendJson("POST", "developer/redeem", { code });
    if (!result.ok) return notify(result.message, { type: "error" });
    setCode("");
    companies.refetch();
  };

  const enter = async (company) => {
    const result = await dataProvider.sendJson("POST", `developer/companies/${company.companyId}/enter`, {});
    if (!result.ok) return notify(result.message, { type: "error" });
    enterCompany(company);
  };

  return (
    <Box
      sx={{
        py: 2,
        display: "grid",
        gap: 2,
        alignItems: "start",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 420px), 1fr))",
      }}
    >
      <Title title={tr("devaccess.companies")} />
      <Box component="form" onSubmit={redeem} sx={{ display: "flex", gap: 2, gridColumn: "1 / -1" }}>
        <TextField
          size="small"
          name="code"
          autoComplete="off"
          label={tr("devaccess.code")}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button type="submit" variant="contained" disabled={!code.trim()}>
          {tr("devaccess.redeem")}
        </Button>
      </Box>
      <QueryState query={companies} />
      {companies.data?.length === 0 && (
        <EmptyState
          icon={ApartmentRoundedIcon}
          title={tr("devaccess.no_companies")}
          hint={tr("devaccess.no_companies_hint")}
        />
      )}
      {(companies.data ?? []).map((c) => (
        <Card key={c.companyId}>
          <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography>{c.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {tr("devaccess.until")}: {formatMoment(c.expiresAt)}
              </Typography>
            </Box>
            <Button onClick={() => enter(c)}>{tr("devaccess.open")}</Button>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};
