import {
  List,
  Datagrid,
  NumberField,
  ReferenceField,
  TextField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  useRecordContext,
  useListContext,
} from "react-admin";
import { Box, Chip, Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";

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
  if (count >= 5) return <StatusChip label="Критично" color="error" />;
  if (count >= 2) return <StatusChip label="Увага" color="warning" />;
  return <StatusChip label="Незначне" color="info" />;
};
SeverityField.defaultProps = { label: "Рівень" };

// Розгортання рядка: конкретні прострочені видачі працівника.
const OverdueDetails = () => {
  const record = useRecordContext();
  if (!record?.assignments?.length) return null;

  return (
    <Box sx={{ display: "grid", gap: 1, py: 1 }}>
      {record.assignments.map((item) => {
        const days = Math.floor((item.overdueMinutes ?? 0) / 1440);

        return (
          <Box
            key={item.assignmentId}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              px: 2,
              py: 1,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <Chip size="small" label={days >= 1 ? `${days} дн.` : "менше доби"} color="error" />

            <Typography variant="body2" sx={{ minWidth: 220 }}>
              Термін: {item.dueAt ? new Date(item.dueAt).toLocaleString("uk-UA") : "—"}
            </Typography>

            <Typography variant="body2">
              Під ризиком: <b>{item.valueAtRisk} ₴</b>
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

const overdueFilters = [
  <ReferenceInput source="userId" reference="users" label="Працівник" key="user" alwaysOn>
    <SelectInput optionText="fullName" label="Працівник" emptyText="Усі працівники" />
  </ReferenceInput>,
];

export const OverdueReportList = () => (
  <List pagination={<ListPagination />}
    actions={<OverdueReportActions />}
    filters={overdueFilters}
    sort={{ field: "totalValueAtRisk", order: "DESC" }}
    title="Звіт про прострочення"
    hasCreate={false}
    empty={false}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick="expand" expand={<OverdueDetails />}>
      <RowNumberField />

      <ReferenceField source="userId" reference="users" label="Працівник" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <SeverityField label="Рівень" />
      <NumberField source="overdueCount" label="Прострочених видач" />
      <NumberField
        source="totalValueAtRisk"
        label="Сума під ризиком, ₴"
        options={{ maximumFractionDigits: 0 }}
      />
    </Datagrid>
  </List>
);
