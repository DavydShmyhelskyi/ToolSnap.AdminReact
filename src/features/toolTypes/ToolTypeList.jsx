import {
  List,
  Datagrid,
  TextField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";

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
  <List pagination={<ListPagination />} actions={<ToolTypeListActions />} title="Категорії інструменту">
    <AutoHideAlert severity="info">
      Тип інструмента — що це: дриль, молоток, болгарка, перфоратор,
      бетономішалка. Джерело живлення (електричний / бензиновий / ручний) —
      це підтип, він задається в моделі.
    </AutoHideAlert>
    <Datagrid rowClick={(id, resource, record) => (record.isSystem ? false : "edit")} bulkActionButtons={false} size="small">
      <RowNumberField />
      <TextField source="title" label="Категорія" />
      <CompanyEntryButtons />
    </Datagrid>
  </List>
);
