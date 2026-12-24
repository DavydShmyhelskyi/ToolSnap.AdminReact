import { Typography } from "@mui/material";
import { useRecordContext, useReference } from "react-admin";
import { useActiveAssignment } from "./useActiveAssignment";
import { tr } from "../i18n";

// Хто зараз тримає інструмент (порожньо, якщо на складі).
export const CurrentHolderField = (props) => {
  const record = useRecordContext(props);
  const { assignment } = useActiveAssignment(record?.id);
  // Імена всіх рядків — одним запитом.
  const { referenceRecord: user } = useReference({
    reference: "users",
    id: assignment?.userId,
    options: { enabled: Boolean(assignment?.userId) },
  });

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
