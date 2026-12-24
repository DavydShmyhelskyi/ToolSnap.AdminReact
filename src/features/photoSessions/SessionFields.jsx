import { ReferenceField, TextField, DateField, FunctionField, useRecordContext } from "react-admin";
import { Box, Typography } from "@mui/material";
import { dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";

// Ідентифікатор потрібен лише щоб відрізнити записи, тому він дрібний і приглушений.
export const SmallId = () => {
  const record = useRecordContext();
  return record ? (
    <Typography component="span" variant="caption" color="text.secondary" display="block">
      {String(record.id).slice(0, 8)}
    </Typography>
  ) : null;
};

export const ActionName = () => (
  <ReferenceField source="actionTypeId" reference="action-types" link={false}>
    <TextField source="title" />
  </ReferenceField>
);

export const WorkerName = () => (
  <ReferenceField source="userId" reference="users" link={false} emptyText="—">
    <TextField source="fullName" />
  </ReferenceField>
);
WorkerName.defaultProps = { label: tr("sessions.worker") };

// Що фотографували: інструмент (кличка й серійний номер) або техніка (держномер).
export const SubjectName = () => {
  const record = useRecordContext();
  if (record?.toolId)
    return (
      <ReferenceField source="toolId" reference="tools" link="show">
        <FunctionField
          render={(tool) => [tool.nickname, tool.serialNumber].filter(Boolean).join(" · ") || "—"}
        />
      </ReferenceField>
    );
  if (record?.vehicleId)
    return (
      <ReferenceField source="vehicleId" reference="vehicles" link="show">
        <TextField source="plateNumber" emptyText={tr("sessions.no_plate")} />
      </ReferenceField>
    );
  return <span>—</span>;
};
SubjectName.defaultProps = { label: tr("sessions.subject") };

// Сесія одним рядком: дія, коли, і короткий ідентифікатор — для списків вибору й посилань.
export const SessionSummary = () => (
  <Box component="span" sx={{ display: "inline-flex", gap: 0.75, alignItems: "baseline" }}>
    <ActionName />
    <DateField source="createdAt" {...dateTime(dateLocale())} />
    <Box component="span" sx={{ "& span": { display: "inline" } }}>
      <SmallId />
    </Box>
  </Box>
);
