import { useRecordContext } from "react-admin";
import { Chip } from "@mui/material";
import { tr } from "../i18n";
import { RowEditButton, RowDeleteButton } from "./RowButtons";
import { HiddenLabel } from "./ColumnLabel";
import { useCanEditSystem } from "./dictionaryRow";

// Системні записи довідників спільні для всіх компаній: змінити їх може лише
// розробник застосунку, тому замість кнопок — позначка.
export const CompanyEntryButtons = () => {
  const record = useRecordContext();
  const canEditSystem = useCanEditSystem();
  if (!record) return null;
  if (record.isSystem && !canEditSystem) {
    return <Chip label={tr("CompanyEntryButtons.systemnyi")} size="small" variant="outlined" />;
  }
  return (
    <>
      <RowEditButton label={<HiddenLabel id="actions" />} />
      <RowDeleteButton label={<HiddenLabel id="actions" />} />
    </>
  );
};
