import { useEffect, useState } from "react";
import { usePermissions, useDataProvider, Link } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Card, CardContent, Grow, Skeleton, Tab, Tabs, Typography } from "@mui/material";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import LocalGasStationRoundedIcon from "@mui/icons-material/LocalGasStationRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import { hasAccess, isAppDeveloper } from "../utils/roles";
import {
  CompanyTab,
  LocationsTab,
  PeriodBar,
  WorkersTab,
} from "../features/statistics/StatisticsTabs";
import { defaultPeriod } from "../features/statistics/period";

// Головний екран: показники, які мають читатись першими. Усі числа - готові зведення
// із сервера (/statistics/company, /tool-valuations/inventory, /fleet-stats): списки
// в браузері обрізаються сторінкою, і підрахунок з них був би неправильним.
// Якщо зведення не прийшло, плитка показує помилку, а не нуль «усе гаразд».
const KpiCard = ({ icon, label, value, hint, to, color = "primary.main", loading, error, delay = 0 }) => {
  if (error) {
    color = "warning.main";
    value = "—";
    hint = "Не вдалося завантажити. Оновіть сторінку.";
  }

  const content = (
    <Card
      sx={{
        height: "100%",
        // Плитка фарбується акцентом теми і трохи піднімається при наведенні.
        borderTop: 3,
        borderTopColor: color,
        "&:hover": { transform: "translateY(-3px)", boxShadow: 8 },
      }}
    >
      <CardContent sx={{ display: "grid", gap: 0.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, color }}>
          {icon}
          <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 0.6 }}>
            {label}
          </Typography>
        </Box>

        {loading ? (
          <Skeleton width={90} height={44} />
        ) : (
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            {value}
          </Typography>
        )}

        <Typography variant="body2" color="text.secondary">
          {hint}
        </Typography>
      </CardContent>
    </Card>
  );

  // Каскадна поява плиток при завантаженні екрана.
  return (
    <Grow in timeout={320} style={{ transitionDelay: `${delay}ms` }}>
      {to ? (
        <Link to={to} sx={{ textDecoration: "none" }}>
          {content}
        </Link>
      ) : (
        content
      )}
    </Grow>
  );
};

const KpiGrid = ({ children }) => (
  <Box
    sx={{
      display: "grid",
      gap: 2,
      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
    }}
  >
    {children}
  </Box>
);

const money = (value) => `${Math.round(value ?? 0).toLocaleString("uk-UA")} ₴`;

// Розробнику застосунку даних компаній не показуємо: лише посилання на його розділ.
const AppDeveloperHome = () => (
  <Box sx={{ p: 2 }}>
    <Typography variant="h5" component="h1" gutterBottom>
      Розробник застосунку
    </Typography>
    <Typography color="text.secondary" paragraph>
      Даних компаній у цій ролі не видно. Доступний розділ «Ліміт розпізнавань».
    </Typography>
    <Link to="/detection-limit">Перейти до ліміту розпізнавань</Link>
  </Box>
);

export const Dashboard = () => {
  const { permissions } = usePermissions();
  return isAppDeveloper(permissions) ? <AppDeveloperHome /> : <CompanyDashboard />;
};

const CompanyDashboard = () => {
  const { permissions } = usePermissions();
  const dataProvider = useDataProvider();

  const canStatistics = hasAccess(permissions, "people");

  // Поточний стан (усього, на руках, прострочено) сервер рахує незалежно від періоду.
  const summary = useQuery({
    queryKey: ["dashboard", "company"],
    queryFn: () => dataProvider.getResource("statistics/company"),
    enabled: canStatistics,
  });
  const inventory = useQuery({
    queryKey: ["dashboard", "inventory"],
    queryFn: () => dataProvider.getResource("tool-valuations/inventory"),
    enabled: canStatistics,
  });

  const [fleet, setFleet] = useState(null);
  const [fleetLoading, setFleetLoading] = useState(true);
  const [fleetError, setFleetError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    dataProvider
      .getResource("fleet-stats")
      .then((data) => {
        if (!cancelled) setFleet(data);
      })
      .catch(() => {
        if (!cancelled) {
          setFleet(null);
          setFleetError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setFleetLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dataProvider]);

  const toolCount = summary.data?.toolsTotal ?? 0;
  const onHands = summary.data?.onHands ?? 0;
  const overdue = summary.data?.overdue ?? 0;
  const inventoryValue = inventory.data?.totalValue ?? 0;
  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState(defaultPeriod);

  // Нижче головних показників: автопарк і статистика (її рахує сервер).
  const tabs = (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Tabs value={canStatistics ? tab : 0} onChange={(_, value) => setTab(value)}>
        <Tab label="Автопарк" />
        {canStatistics && <Tab label="Компанія" />}
        {canStatistics && <Tab label="Об'єкти" />}
        {canStatistics && <Tab label="Працівники" />}
      </Tabs>
      {tab > 0 && canStatistics && <PeriodBar period={period} onChange={setPeriod} />}
      {(tab === 0 || !canStatistics) && (
        <KpiGrid>
            <KpiCard
              icon={<LocalShippingRoundedIcon fontSize="small" />}
              delay={0}
              label="Одиниць техніки"
              value={fleet?.totalVehicles ?? 0}
              hint={`Закріплено: ${fleet?.assignedVehicles ?? 0}`}
              to="/vehicles"
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<LocalGasStationRoundedIcon fontSize="small" />}
              delay={70}
              label="Пальне за місяць"
              value={money(fleet?.fuelCostThisMonth)}
              hint={
                fleet?.pendingFuelLogs
                  ? `Чекають підтвердження: ${fleet.pendingFuelLogs}`
                  : "Усі заправки підтверджено"
              }
              to="/fuel-logs"
              color={fleet?.pendingFuelLogs ? "warning.main" : "info.main"}
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<DescriptionRoundedIcon fontSize="small" />}
              delay={140}
              label="Документи"
              value={fleet?.expiringDocuments ?? 0}
              hint="Спливають у найближчі 30 днів"
              to="/vehicle-documents"
              color={fleet?.expiringDocuments ? "error.main" : "success.main"}
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<BuildCircleRoundedIcon fontSize="small" />}
              delay={210}
              label="ТО на підході"
              value={fleet?.maintenanceDueSoon ?? 0}
              hint={
                fleet?.overdueAssignments
                  ? `Прострочених закріплень: ${fleet.overdueAssignments}`
                  : "Планових робіт у межах місяця"
              }
              to="/vehicle-maintenance"
              color="secondary.main"
              loading={fleetLoading}
              error={fleetError}
            />
          </KpiGrid>
      )}
      {tab === 1 && canStatistics && <CompanyTab period={period} />}
      {tab === 2 && canStatistics && <LocationsTab period={period} />}
      {tab === 3 && canStatistics && <WorkersTab period={period} />}
    </Box>
  );

  return (
    <Box sx={{ display: "grid", gap: 3, mt: 2 }}>
      {canStatistics && (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Інструмент
          </Typography>

          <KpiGrid>
            <KpiCard
              icon={<BuildRoundedIcon fontSize="small" />}
              delay={0}
              label="Інструментів"
              value={toolCount}
              hint={`Вільних: ${Math.max(0, toolCount - onHands)}`}
              to="/tools"
              loading={summary.isLoading}
              error={summary.isError}
            />
            <KpiCard
              icon={<AssignmentRoundedIcon fontSize="small" />}
              delay={70}
              label="На руках"
              value={onHands}
              hint="Незакриті видачі"
              to="/tool-assignments"
              color="info.main"
              loading={summary.isLoading}
              error={summary.isError}
            />
            <KpiCard
              icon={<ReportProblemRoundedIcon fontSize="small" />}
              delay={140}
              label="Прострочень"
              value={overdue}
              hint={overdue ? "Потрібна увага" : "Усе в межах терміну"}
              to={hasAccess(permissions, "reports") ? "/overdue-report" : undefined}
              color={overdue ? "error.main" : "success.main"}
              loading={summary.isLoading}
              error={summary.isError}
            />
            <KpiCard
              icon={<PaidRoundedIcon fontSize="small" />}
              delay={210}
              label="Вартість інвентарю"
              value={money(inventoryValue)}
              hint="Сума цін придбання"
              to={hasAccess(permissions, "reports") ? "/tool-valuations" : undefined}
              color="secondary.main"
              loading={inventory.isLoading}
              error={inventory.isError}
            />
          </KpiGrid>
        </Box>
      )}

      {tabs}
    </Box>
  );
};
