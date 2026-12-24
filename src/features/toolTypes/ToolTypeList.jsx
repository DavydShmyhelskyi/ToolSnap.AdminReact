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
import { useDictionaryRowClick } from "../../components/dictionaryRow";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

// Категорія інструмента = довідник tool_types на сервері.
// Базові категорії: електроінструмент, бензоінструмент, ручний інструмент.
// «Техніка» — це окремий майбутній модуль, а не категорія інструмента.
const ToolTypeListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("ToolTypeList.dodaty_katehoriiu")} />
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
  <List
    pagination={<ListPagination />}
    actions={<ToolTypeListActions />}
    title={tr("ToolTypeList.katehorii_instrumentu")}
  >
    <AutoHideAlert severity="info">{tr("ToolTypeList.typ_instrumenta_shcho_tse")}</AutoHideAlert>
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("ToolTypeList.katehoriia")} />
      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
