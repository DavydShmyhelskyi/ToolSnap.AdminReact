import { EditButton, DeleteButton, useRecordContext } from "react-admin";
import { Chip } from "@mui/material";

// Системні записи довідників спільні для всіх компаній: змінити їх може лише
// розробник застосунку, тому замість кнопок — позначка.
export const CompanyEntryButtons = () => {
  const record = useRecordContext();
  if (!record) return null;
  if (record.isSystem) {
    return <Chip label="Системний" size="small" variant="outlined" />;
  }
  return (
    <>
      <EditButton label="" />
      <DeleteButton label="" />
    </>
  );
};
