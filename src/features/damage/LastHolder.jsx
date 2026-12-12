import { useGetOne } from "react-admin";
import { Typography } from "@mui/material";
import { dateLocale, tr } from "../../i18n";

export const LastHolder = ({ assignment }) => {
  const { data: user } = useGetOne("users", { id: assignment.userId });
  return (
    <Typography variant="body2" color="text.secondary">
      {tr("damage.last_holder", {
        name: user?.fullName ?? "…",
        date: new Date(assignment.takenAt).toLocaleDateString(dateLocale()),
      })}
    </Typography>
  );
};
