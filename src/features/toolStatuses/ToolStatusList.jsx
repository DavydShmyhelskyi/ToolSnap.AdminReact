import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
} from "react-admin";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const ToolStatusListActions = () => (
  <TopToolbar>
    <ExportButton filename="statusy" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder={tr("ToolStatusList.poshuk")} key="q" />];

export const ToolStatusList = () => (
  <List
    pagination={<ListPagination />}
    actions={<ToolStatusListActions />}
    filters={filters}
    title={tr("ToolStatusList.statusy_instrumentu")}
  >
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      {tr("ToolStatusList.napr_dostupnyi_vykorystovuietsia_na")}
    </AutoHideAlert>
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("ToolStatusList.status")} />
    </Datagrid>
  </List>
);
