import { Suspense, lazy } from "react";
import { Link, useDataProvider, useGetList } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Card, CardContent, Skeleton, Typography } from "@mui/material";
import { ChartCard } from "../../components/charts/ChartCard";
import { ColumnChart } from "../../components/charts/ColumnChart";
import { BarList } from "../../components/charts/BarList";
import { byWeek } from "../../components/charts/palette";
import { Thumb } from "../../components/Thumb";
import { formatMoment } from "../../utils/datetime";
import { prettyModel } from "../../utils/names";
import { dateLocale, tr } from "../../i18n";
import { localDay } from "../../utils/datetime";

// Карта важка, а вкладка відкривається першою: вантажимо її окремо.
const LocationMapView = lazy(() =>
  import("../locations/LocationMap").then((m) => ({ default: m.LocationMapView })),
);

const money = (value) => `${Math.round(value).toLocaleString(dateLocale())} ₴`;
const compact = (value) => new Intl.NumberFormat(dateLocale(), { notation: "compact" }).format(value);

// Дванадцять повних тижнів, що закінчуються сьогодні.
const lastWeeks = () => {
  const to = new Date();
  const from = new Date();
  // Днями, а не годинами: у добі переведення годинника їх 23 або 25.
  from.setDate(from.getDate() - (12 * 7 - 1));
  return { from: localDay(from), to: localDay(to) };
};

const shortDay = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(dateLocale(), {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const monthName = (iso, month) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(dateLocale(), { month, timeZone: "UTC" });

const EVENT_TEXT = {
  take: "charts.event_take",
  return: "charts.event_return",
  damage: "charts.event_damage",
};

const EventFeed = ({ query }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
        {tr("charts.events")}
      </Typography>
      {query.isError ? (
        <Typography color="text.secondary">{tr("Dashboard.ne_vdalosia_zavantazhyty_onovit")}</Typography>
      ) : !query.data ? (
        <Skeleton variant="rounded" height={280} />
      ) : query.data.length === 0 ? (
        <Typography color="text.secondary">{tr("charts.no_events")}</Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.5 }}>
          {query.data.map((e) => (
            <Box
              component="li"
              key={`${e.assignmentId}-${e.kind}`}
              sx={{ display: "flex", gap: 1.5, alignItems: "center" }}
            >
              <Thumb id={e.toolId} size={40} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" noWrap>
                  <b>{e.worker}</b> {tr(EVENT_TEXT[e.kind] ?? EVENT_TEXT.return)}{" "}
                  <Link to={`/tools/${e.toolId}/show`}>{prettyModel(e.model)}</Link>
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div" noWrap>
                  {formatMoment(e.at)} · {e.location}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </CardContent>
  </Card>
);

/** Графіки «Огляду». summary і fleet уже завантажив сам екран. */
export const MainCharts = ({ visiting = false, summary, fleet, fleetLoading, fleetError }) => {
  const dataProvider = useDataProvider();
  const period = lastWeeks();
  const stats = (path) => ({
    queryKey: ["statistics", path, period.from, period.to],
    queryFn: () => dataProvider.getResource(`statistics/${path}?from=${period.from}&to=${period.to}`),
  });
  const company = useQuery(stats("company"));
  // Гостю сервер не віддає людей, подій і карти: цих карток для нього немає.
  const workers = useQuery({ ...stats("workers"), enabled: !visiting });
  const events = useQuery({
    queryKey: ["statistics", "events"],
    queryFn: () => dataProvider.getResource("statistics/events?take=8"),
    enabled: !visiting,
  });
  const places = useGetList("locations", { pagination: { page: 1, perPage: 200 } }, { enabled: !visiting });

  const weeks = byWeek(company.data?.perDay, period.from, period.to).map((w) => ({
    tick: shortDay(w.key),
    label: tr("charts.week_of", { day: shortDay(w.key) }),
    values: { takes: w.takes, returns: w.returns },
  }));
  const states = summary.data?.states;
  const stateRows = [
    ["free", "charts.state_free"],
    ["onHands", "charts.state_on_hands"],
    ["rented", "charts.state_rented"],
    ["service", "charts.state_service"],
    ["lost", "charts.state_lost"],
    ["writtenOff", "charts.state_written_off"],
  ].map(([key, label]) => ({ label: tr(label), value: states?.[key] ?? 0 }));
  const fuel = (fleet?.fuelByMonth ?? []).map((m) => ({
    tick: monthName(m.month, "short"),
    label: monthName(m.month, "long"),
    values: { takes: m.amount },
  }));
  const debtors = (workers.data ?? [])
    .filter((w) => w.debtAmount > 0)
    .sort((a, b) => b.debtAmount - a.debtAmount)
    .slice(0, 5)
    .map((w) => ({ label: w.fullName, value: w.debtAmount }));

  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "repeat(12, minmax(0, 1fr))" },
      }}
    >
      <Box sx={{ gridColumn: { lg: "span 8" } }}>
        <ChartCard
          title={tr("charts.movement")}
          hint={tr("charts.movement_hint")}
          loading={company.isPending}
          error={company.isError}
          empty={weeks.every((w) => !w.values.takes && !w.values.returns) && tr("charts.no_movement")}
          columns={[tr("charts.week"), tr("StatisticsTabs.vydano"), tr("StatisticsTabs.povernuto")]}
          rows={weeks.map((w) => [w.tick, w.values.takes, w.values.returns])}
        >
          <ColumnChart
            data={weeks}
            series={[
              { key: "takes", label: tr("StatisticsTabs.vydano") },
              { key: "returns", label: tr("StatisticsTabs.povernuto") },
            ]}
          />
        </ChartCard>
      </Box>
      <Box sx={{ gridColumn: { lg: "span 4" } }}>
        <ChartCard
          title={tr("charts.states")}
          loading={summary.isLoading}
          error={summary.isError}
          empty={!summary.data?.toolsTotal && tr("charts.no_tools")}
          columns={[tr("StatusChips.stan"), tr("Dashboard.instrumentiv")]}
          rows={stateRows.map((r) => [r.label, r.value])}
        >
          <BarList rows={stateRows} />
        </ChartCard>
      </Box>
      <Box sx={{ gridColumn: { lg: "span 6" } }}>
        <ChartCard
          title={tr("charts.fuel")}
          hint={tr("charts.fuel_hint")}
          loading={fleetLoading}
          error={fleetError}
          empty={fuel.every((m) => !m.values.takes) && tr("charts.no_fuel")}
          columns={[tr("charts.month"), tr("charts.amount")]}
          rows={fuel.map((m) => [m.label, money(m.values.takes)])}
        >
          <ColumnChart
            data={fuel}
            series={[{ key: "takes", label: tr("charts.fuel") }]}
            format={money}
            axis={compact}
          />
        </ChartCard>
      </Box>
      {!visiting && (
        <>
          <Box sx={{ gridColumn: { lg: "span 6" } }}>
            <ChartCard
              title={tr("charts.debtors")}
              hint={tr("charts.debtors_hint")}
              loading={workers.isPending}
              error={workers.isError}
              empty={debtors.length === 0 && tr("charts.no_debts")}
              columns={[tr("StatisticsTabs.pratsivnyk"), tr("StatisticsTabs.borh")]}
              rows={debtors.map((d) => [d.label, money(d.value)])}
            >
              <BarList rows={debtors} format={money} />
            </ChartCard>
          </Box>
          <Box sx={{ gridColumn: { lg: "span 7" } }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
                  {tr("charts.places")}
                </Typography>
                <Suspense fallback={<Skeleton variant="rounded" height={380} />}>
                  <LocationMapView
                    locations={places.data?.filter((p) => p.isActive !== false)}
                    height={380}
                    mb={0}
                  />
                </Suspense>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ gridColumn: { lg: "span 5" } }}>
            <EventFeed query={events} />
          </Box>
        </>
      )}
    </Box>
  );
};
