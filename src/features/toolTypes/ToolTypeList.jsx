import {
  List,
  Datagrid,
  TextField,
  EditButton,
  DeleteButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { Alert } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";

// Категорія інструмента = довідник tool_types на сервері.
// Базові категорії: електроінструмент, бензоінструмент, ручний інструмент.
// «Техніка» — це окремий майбутній модуль, а не категорія інструмента.
const ToolTypeListActions = () => (
  <TopToolbar>
    <CreateButton label="Додати категорію" />
    <ExportButton filename="kategorii" />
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

export const ToolTypeList = () => (
  <List actions={<ToolTypeListActions />} title="Категорії інструменту">
    <Alert severity="info" sx={{ mb: 2 }}>
      Базові категорії: електроінструмент, бензоінструмент, ручний інструмент.
      Нові додаються тут же. Техніка — окремий модуль, не категорія.
    </Alert>
    <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Категорія" />
      <EditButton label="" />
      <DeleteButton label="" />
    </Datagrid>
  </List>
);
