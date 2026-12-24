import {
  List,
  Datagrid,
  NumberField,
  ReferenceField,
  TextField,
  ReferenceInput,
  TopToolbar,
  useRecordContext,
  useListContext,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Box, Chip, Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";
import { NamedExpandColumn } from "../../components/NamedExpandColumn";
import { formatMoment, formatMoney } from "../../utils/datetime";

// Сервер віддає звіт, згрупований по працівнику:
// { userId, overdueCount, totalValueAtRisk, assignments: [...] }.
// id для react-admin добудовує dataProvider (id = userId).
const OverdueReportActions = () => (
  <TopToolbar>
    <ExportButton filename="prostrochennia" />
  </TopToolbar>
);

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

const SeverityField = () => {
  const record = useRecordContext();
  if (!record) return null;

  const count = record.overdueCount ?? 0;
  if (count >= 5) return <StatusChip label={tr("OverdueReportList.krytychno")} color="error" />;
  if (count >= 2) return <StatusChip label={tr("OverdueReportList.uvaha")} color="warning" />;
  return <StatusChip label={tr("OverdueReportList.neznachne")} color="info" />;
};
SeverityField.defaultProps = { label: tr("OverdueReportList.riven") };

const OverdueTool = ({ id }) => (
  <ReferenceField record={{ id, toolId: id }} source="toolId" reference="tools" link="show" emptyText="—">
    <TextField source="serialNumber" sx={{ fontWeight: 600 }} />{" "}
    <ReferenceField source="modelId" reference="models" link={false}>
      <TextField source="title" color="text.secondary" />
    </ReferenceField>
  </ReferenceField>
);

// Розгортання рядка: конкретні прострочені видачі працівника.
const OverdueDetails = () => {
  const record = useRecordContext();
  if (!record?.assignments?.length) return null;

  return (
    // На телефоні таблиця ширша за екран: подробиці тримаємо в його межах.
    <Box sx={{ display: "grid", gap: 1, py: 1, maxWidth: { xs: "calc(100vw - 64px)", sm: "none" } }}>
      {record.assignments.map((item) => {
        const days = Math.floor((item.overdueMinutes ?? 0) / 1440);

        return (
          <Box
            key={item.assignmentId}
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              columnGap: 2,
              rowGap: 0.5,
              px: 2,
              py: 1,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <Chip
              size="small"
              label={days >= 1 ? tr("OverdueReportList.dn", { days }) : tr("OverdueReportList.menshe_doby")}
              color="error"
            />
            <OverdueTool id={item.toolId} />

            <Typography variant="body2" sx={{ minWidth: { sm: 220 } }}>
              {tr("OverdueReportList.termin")} {item.dueAt ? formatMoment(item.dueAt) : "—"}
            </Typography>

            <Typography variant="body2">
              {tr("OverdueReportList.pid_ryzykom")} <b>{formatMoney(item.valueAtRisk)}</b>
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

const overdueFilters = [
  <ReferenceInput
    source="userId"
    reference="users"
    label={tr("OverdueReportList.pratsivnyk")}
    key="user"
    alwaysOn
  >
    <SearchSelect
      optionText="fullName"
      label={tr("OverdueReportList.pratsivnyk")}
      emptyText={tr("OverdueReportList.usi_pratsivnyky")}
    />
  </ReferenceInput>,
];

export const OverdueReportList = () => (
  <List
    pagination={<ListPagination />}
    actions={<OverdueReportActions />}
    filters={overdueFilters}
    sort={{ field: "totalValueAtRisk", order: "DESC" }}
    title={tr("OverdueReportList.zvit_pro_prostrochennia")}
    hasCreate={false}
    empty={false}
  >
    <NamedExpandColumn>
      <Datagrid bulkActionButtons={false} size="small" rowClick="expand" expand={<OverdueDetails />}>
        <RowNumberField label={<HiddenLabel id="number" />} />

        <ReferenceField
          source="userId"
          reference="users"
          sortable={false}
          label={tr("OverdueReportList.pratsivnyk")}
          link={false}
        >
          <TextField source="fullName" />
        </ReferenceField>

        <SeverityField label={tr("OverdueReportList.riven")} />
        <NumberField source="overdueCount" label={tr("OverdueReportList.prostrochenykh_vydach")} />
        <NumberField
          source="totalValueAtRisk"
          label={tr("OverdueReportList.suma_pid_ryzykom")}
          options={{ maximumFractionDigits: 0 }}
        />
      </Datagrid>
    </NamedExpandColumn>
  </List>
);
