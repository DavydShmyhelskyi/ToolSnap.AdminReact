import {
  InfiniteList,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { SearchSelect, ToolSelect } from "../../components/SearchSelect";
import { Typography } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { AssignmentStateField } from "../../components/StatusChips";
import { useNow } from "../../utils/useNow";

import { InfiniteListFooter } from "../../components/LoadMore";
import { AttentionField } from "../../components/Attention";
import { col, dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { RowShowButton } from "../../components/RowButtons";
import { ThumbField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";
import { NarrowCards } from "../../components/NarrowCards";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";

const ToolAssignmentListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("ToolAssignmentList.vydaty_instrument")} />
    <ExportButton filename="vydachi" />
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

// Наскільки прострочено — рахуємо від dueAt, поки інструмент не повернуто.
const OverdueForField = () => {
  const record = useRecordContext();
  const now = useNow();

  if (!now || !record?.dueAt || record.returnedAt || !record.isOverdue) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  const days = Math.floor((now - new Date(record.dueAt).getTime()) / 86_400_000);
  const label = days >= 1 ? tr("ToolAssignmentList.dn", { days }) : tr("ToolAssignmentList.menshe_doby");

  return (
    <Typography variant="body2" color="error.main" fontWeight={600}>
      {label}
    </Typography>
  );
};
OverdueForField.defaultProps = { label: tr("ToolAssignmentList.prostrocheno_na") };

const assignmentFilters = [
  <SelectInput
    source="attention"
    label={tr("ToolAssignmentList.potrebuie_uvahy")}
    choices={[{ id: "yes", name: tr("ToolAssignmentList.lyshe_z_poznachkamy") }]}
    emptyText={tr("ToolAssignmentList.usi")}
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="state"
    label={tr("ToolAssignmentList.stan")}
    emptyText={tr("ToolAssignmentList.usi")}
    choices={[
      { id: "issued", name: tr("ToolAssignmentList.na_rukakh") },
      { id: "overdue", name: tr("ToolAssignmentList.prostrocheni") },
      { id: "returned", name: tr("ToolAssignmentList.povernuti") },
    ]}
    key="state"
    alwaysOn
  />,
  <ReferenceInput
    source="userId"
    reference="users"
    label={tr("ToolAssignmentList.pratsivnyk")}
    key="user"
    alwaysOn
  >
    <SearchSelect
      optionText="fullName"
      label={tr("ToolAssignmentList.pratsivnyk")}
      emptyText={tr("ToolAssignmentList.usi_pratsivnyky")}
    />
  </ReferenceInput>,
  <ToolSelect
    source="toolId"
    key="tool"
    label={tr("ToolAssignmentList.instrument")}
    emptyText={tr("ToolAssignmentList.bud_iakyi")}
  />,
];

export const ToolAssignmentList = () => {
  const narrow = useNarrowScreen();
  return (
    <InfiniteList
      perPage={50}
      pagination={<InfiniteListFooter />}
      actions={<ToolAssignmentListActions />}
      filters={assignmentFilters}
      sort={{ field: "takenAt", order: "DESC" }}
      title={tr("ToolAssignmentList.vydachi_ta_povernennia")}
    >
      {narrow ? (
        <NarrowCards
          photo={<ThumbField kind="tool" source="toolId" />}
          title={
            <ReferenceField source="toolId" reference="tools" link="show">
              <TextField source="serialNumber" />
            </ReferenceField>
          }
          state={<AssignmentStateField />}
          actions={<RowShowButton />}
        >
          <ReferenceField source="userId" reference="users" link={false}>
            <TextField source="fullName" />
          </ReferenceField>
          {" · "}
          <DateField source="takenAt" {...dateTime(dateLocale())} />
        </NarrowCards>
      ) : (
        <Datagrid rowClick="show" bulkActionButtons={false} size="small">
          <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />

          <ThumbField
            kind="tool"
            source="toolId"
            label={<HiddenLabel id="photo" />}
            sortable={false}
            {...col("fit")}
          />
          <ReferenceField
            source="toolId"
            reference="tools"
            sortable={false}
            label={tr("ToolAssignmentList.instrument")}
            link="edit"
            {...col("fit", "key")}
          >
            <TextField source="serialNumber" />
          </ReferenceField>

          <ReferenceField
            source="userId"
            reference="users"
            sortable={false}
            label={tr("ToolAssignmentList.pratsivnyk")}
            link={false}
          >
            <TextField source="fullName" />
          </ReferenceField>

          <AssignmentStateField label={tr("ToolAssignmentList.stan")} />
          <DateField source="takenAt" label={tr("ToolAssignmentList.vydano")} {...dateTime(dateLocale())} />
          <DateField
            source="dueAt"
            label={tr("ToolAssignmentList.povernuty_do")}
            {...dateTime(dateLocale())}
            emptyText="—"
          />
          <OverdueForField label={tr("ToolAssignmentList.prostrocheno_na")} {...col("fit", "minor")} />
          <DateField
            source="returnedAt"
            label={tr("ToolAssignmentList.povernuto")}
            {...dateTime(dateLocale())}
            emptyText="—"
            {...col("fit", "minor")}
          />

          <RowShowButton label={<HiddenLabel id="actions" />} />
          <AttentionField subjectType="tool_assignment" label={tr("ToolAssignmentList.poznachky")} />
        </Datagrid>
      )}
    </InfiniteList>
  );
};
