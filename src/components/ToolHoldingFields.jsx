import { Typography } from "@mui/material";
import { useRecordContext, useGetOne } from "react-admin";
import { useActiveAssignment } from "./useActiveAssignment";
import { tr } from "../i18n";

// Хто зараз тримає інструмент (порожньо, якщо на складі).
export const CurrentHolderField = (props) => {
  const record = useRecordContext(props);
  const { assignment } = useActiveAssignment(record?.id);
  const { data: user } = useGetOne(
    "users",
    { id: assignment?.userId },
    { enabled: Boolean(assignment?.userId) }
  );

  if (!record) return null;
  if (!assignment) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  return <Typography variant="body2">{user?.fullName ?? "…"}</Typography>;
};
CurrentHolderField.defaultProps = { label: tr("ToolHoldingFields.khto_trymaie") };
