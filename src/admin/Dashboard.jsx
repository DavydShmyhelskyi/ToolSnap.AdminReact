import { useEffect, useState } from "react";
import { usePermissions, useDataProvider, Link, Title } from "react-admin";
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
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { EmptyState } from "../components/EmptyState";
import { developerCompany } from "../features/developer/company";
import { hasAccess, isAppDeveloper } from "../utils/roles";
import {
  CompanyTab,
  LocationsTab,
  PeriodBar,
  WorkersTab,
} from "../features/statistics/StatisticsTabs";
import { MainCharts } from "../features/statistics/MainCharts";
import { defaultPeriod } from "../features/statistics/period";
import { dateLocale, tr } from "../i18n";
import HandshakeRoundedIcon from "@mui/icons-material/HandshakeRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import { MODULES, useModules } from "../features/modules/useModules";
import { AttentionRow } from "../features/attention/Overview";
import { useModuleSummary } from "../features/attention/useModuleSummary";

// Головний екран: показники, які мають читатись першими. Усі числа - готові зведення
// із сервера (/statistics/company, /tool-valuations/inventory, /fleet-stats): списки
// в браузері обрізаються сторінкою, і підрахунок з них був би неправильним.
// Якщо зведення не прийшло, плитка показує помилку, а не нуль «усе гаразд».
const KpiCard = ({ icon, label, value, hint, to, color = "primary.main", loading, error, delay = 0 }) => {
  if (error) {
    color = "warning.main";
    value = "—";
    hint = tr("Dashboard.ne_vdalosia_zavantazhyty_onovit");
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
          <Typography component="p" variant="h4" sx={{ fontWeight: 800 }}>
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

const TAB_KEY = "toolsnap.overviewTab";
const readTab = () => {
  try {
    return window.localStorage.getItem(TAB_KEY);
  } catch {
    return null;
  }
};

const money = (value) => `${Math.round(value ?? 0).toLocaleString(dateLocale())} ₴`;

// Розробнику застосунку даних компаній не показуємо: лише посилання на його розділ.
const AppDeveloperHome = () => (
  <Box sx={{ p: 2 }}>
    <Title title={tr("Menu.ohliad")} />
    <Typography variant="h5" component="h2" gutterBottom>
      {tr("Dashboard.rozrobnyk_zastosunku")}
    </Typography>
    <Typography color="text.secondary" paragraph>
      {tr("Dashboard.danykh_kompanii_u_tsii")}
    </Typography>
    <Link to="/detection-limit">{tr("Dashboard.pereity_do_limitu_rozpiznavan")}</Link>
  </Box>
);

export const Dashboard = () => {
  const { permissions } = usePermissions();
  const visiting = developerCompany();
  if (isAppDeveloper(permissions)) return <AppDeveloperHome />;
  if (visiting && !visiting.permissions.overview)
    return (
      <>
        <Title title={tr("Menu.ohliad")} />
        <EmptyState icon={VisibilityOffRoundedIcon} title={tr("devaccess.no_overview")} hint={tr("devaccess.no_overview_hint")} />
      </>
    );
  return <CompanyDashboard />;
};

const CompanyDashboard = () => {
  const { permissions } = usePermissions();
  const dataProvider = useDataProvider();

  // Розробник-гість бачить лише видане: без дозволу на «Огляд» показуємо це прямо, а не помилки в кожній плитці.
  const visiting = developerCompany();
  const canStatistics = hasAccess(permissions, "people");
  const canInventory = canStatistics && !visiting;

  // Поточний стан (усього, на руках, прострочено) сервер рахує незалежно від періоду.
  const summary = useQuery({
    queryKey: ["dashboard", "company"],
    queryFn: () => dataProvider.getResource("statistics/company"),
    enabled: canStatistics,
  });
  const inventory = useQuery({
    queryKey: ["dashboard", "inventory"],
    queryFn: () => dataProvider.getResource("tool-valuations/inventory"),
    enabled: canInventory,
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
  const [period, setPeriod] = useState(defaultPeriod);
  const { isEnabled } = useModules();

  // Вкладки: «Інструмент» поряд з іншими, модулі — лише ввімкнені. Вибрана запам'ятовується.
  const rentalOn = canStatistics && !visiting && isEnabled(MODULES.toolRental);
  const shiftsOn = canStatistics && !visiting && isEnabled(MODULES.workTime);
  const reportsOn = canStatistics && !visiting && isEnabled(MODULES.workReport);
  const names = [
    ...(canStatistics ? [["tools", "charts.main_tab"]] : []),
    ["fleet", "Dashboard.avtopark"],
    ...(canStatistics
      ? [["company", "Dashboard.kompaniia"], ["locations", "Dashboard.ob_iekty"], ...(visiting ? [] : [["workers", "Dashboard.pratsivnyky"]])]
      : []),
    ...(rentalOn ? [["rentals", "Menu.orenda"]] : []),
    ...(shiftsOn ? [["shifts", "Menu.robochyi_chas"]] : []),
    ...(reportsOn ? [["reports", "Menu.fotozvity"]] : []),
  ];
  const [chosen, setChosen] = useState(readTab);
  const tab = names.some(([key]) => key === chosen) ? chosen : names[0][0];
  const selectTab = (value) => {
    setChosen(value);
    try {
      window.localStorage.setItem(TAB_KEY, value);
    } catch {
      // Приватний режим — вибір живе лише до перезавантаження.
    }
  };

  const rentals = useModuleSummary(dataProvider, "rentals", "rentals?status=open", tab === "rentals");
  const shifts = useModuleSummary(dataProvider, "shifts", "work-shifts", tab === "shifts");
  const reports = useModuleSummary(dataProvider, "reports", "work-reports", tab === "reports");

  return (
    <Box sx={{ display: "grid", gap: 2, mt: 2 }}>
      <Title title={tr("Menu.ohliad")} />
      <AttentionRow />
      <Tabs value={tab} onChange={(_, value) => selectTab(value)} variant="scrollable" scrollButtons="auto">
        {names.map(([key, label]) => (
          <Tab key={key} value={key} label={tr(label)} />
        ))}
      </Tabs>
      {["company", "locations", "workers"].includes(tab) && <PeriodBar period={period} onChange={setPeriod} />}
      {tab === "tools" && (
          <KpiGrid>
            <KpiCard
              icon={<BuildRoundedIcon fontSize="small" />}
              delay={0}
              label={tr("Dashboard.instrumentiv")}
              value={toolCount}
              hint={tr("Dashboard.vilnykh", { v1: summary.data?.states?.free ?? 0 })}
              to="/tools"
              loading={summary.isLoading}
              error={summary.isError}
            />
            <KpiCard
              icon={<AssignmentRoundedIcon fontSize="small" />}
              delay={70}
              label={tr("Dashboard.na_rukakh")}
              value={onHands}
              hint={tr("Dashboard.nezakryti_vydachi")}
              to="/tool-assignments"
              color="info.main"
              loading={summary.isLoading}
              error={summary.isError}
            />
            <KpiCard
              icon={<ReportProblemRoundedIcon fontSize="small" />}
              delay={140}
              label={tr("Dashboard.prostrochen")}
              value={overdue}
              hint={overdue ? tr("Dashboard.potribna_uvaha") : tr("Dashboard.use_v_mezhakh_terminu")}
              to={hasAccess(permissions, "reports") ? "/overdue-report" : undefined}
              color={overdue ? "error.main" : "success.main"}
              loading={summary.isLoading}
              error={summary.isError}
            />
            {canInventory && <KpiCard
              icon={<PaidRoundedIcon fontSize="small" />}
              delay={210}
              label={tr("Dashboard.vartist_inventariu")}
              value={money(inventoryValue)}
              hint={tr("Dashboard.suma_tsin_prydbannia")}
              to={hasAccess(permissions, "reports") ? "/tool-valuations" : undefined}
              color="secondary.main"
              loading={inventory.isLoading}
              error={inventory.isError}
            />}
          </KpiGrid>
      )}
      {tab === "tools" && (
        <MainCharts visiting={Boolean(visiting)} summary={summary} fleet={fleet} fleetLoading={fleetLoading} fleetError={fleetError} />
      )}
      {tab === "fleet" && (
        <KpiGrid>
            <KpiCard
              icon={<LocalShippingRoundedIcon fontSize="small" />}
              delay={0}
              label={tr("Dashboard.odynyts_tekhniky")}
              value={fleet?.totalVehicles ?? 0}
              hint={tr("Dashboard.zakripleno", { v1: fleet?.assignedVehicles ?? 0 })}
              to="/vehicles"
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<LocalGasStationRoundedIcon fontSize="small" />}
              delay={70}
              label={tr("Dashboard.palne_za_misiats")}
              value={money(fleet?.fuelCostThisMonth)}
              hint={
                fleet?.pendingFuelLogs
                  ? tr("Dashboard.chekaiut_pidtverdzhennia", { pendingFuelLogs: fleet.pendingFuelLogs })
                  : tr("Dashboard.usi_zapravky_pidtverdzheno")
              }
              to="/fuel-logs"
              color={fleet?.pendingFuelLogs ? "warning.main" : "info.main"}
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<DescriptionRoundedIcon fontSize="small" />}
              delay={140}
              label={tr("Dashboard.dokumenty")}
              value={fleet?.expiringDocuments ?? 0}
              hint={tr("Dashboard.splyvaiut_u_naiblyzhchi_30")}
              to="/vehicle-documents"
              color={fleet?.expiringDocuments ? "error.main" : "success.main"}
              loading={fleetLoading}
              error={fleetError}
            />
            <KpiCard
              icon={<BuildCircleRoundedIcon fontSize="small" />}
              delay={210}
              label={tr("Dashboard.to_na_pidkhodi")}
              value={fleet?.maintenanceDueSoon ?? 0}
              hint={
                fleet?.overdueAssignments
                  ? tr("Dashboard.prostrochenykh_zakriplen", { overdueAssignments: fleet.overdueAssignments })
                  : tr("Dashboard.planovykh_robit_u_mezhakh")
              }
              to="/vehicle-maintenance"
              color="secondary.main"
              loading={fleetLoading}
              error={fleetError}
            />
          </KpiGrid>
      )}
      {tab === "company" && <CompanyTab period={period} />}
      {tab === "locations" && <LocationsTab period={period} />}
      {tab === "workers" && <WorkersTab period={period} />}
      {tab === "rentals" && (
        <KpiGrid>
          <KpiCard
            icon={<HandshakeRoundedIcon fontSize="small" />}
            label={tr("overview.rentals_open")}
            value={rentals.data?.length ?? 0}
            hint={tr("overview.rentals_overdue", {
              count: (rentals.data ?? []).filter((x) => x.isOverdue).length,
            })}
            to="/rentals"
            loading={rentals.isLoading}
            error={rentals.isError}
          />
        </KpiGrid>
      )}
      {tab === "shifts" && (
        <KpiGrid>
          <KpiCard
            icon={<AccessTimeRoundedIcon fontSize="small" />}
            label={tr("overview.shifts_open")}
            value={(shifts.data ?? []).filter((x) => !x.endedAt).length}
            hint={tr("overview.shifts_today", { count: shifts.data?.length ?? 0 })}
            to="/work-time"
            loading={shifts.isLoading}
            error={shifts.isError}
          />
        </KpiGrid>
      )}
      {tab === "reports" && (
        <KpiGrid>
          <KpiCard
            icon={<PhotoCameraRoundedIcon fontSize="small" />}
            label={tr("overview.reports_new")}
            value={(reports.data ?? []).filter((x) => x.status === "submitted").length}
            hint={tr("overview.reports_total", { count: reports.data?.length ?? 0 })}
            to="/work-reports"
            loading={reports.isLoading}
            error={reports.isError}
          />
        </KpiGrid>
      )}
    </Box>
  );
};
