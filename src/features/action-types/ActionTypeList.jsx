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

const ActionTypeListActions = () => (
  <TopToolbar>
    <ExportButton filename="typy-diy" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder={tr("ActionTypeList.poshuk")} key="q" />];

export const ActionTypeList = () => (
  <List
    pagination={<ListPagination />}
    actions={<ActionTypeListActions />}
    filters={filters}
    title={tr("ActionTypeList.typy_dii")}
  >
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      {tr("ActionTypeList.vykorystovuiutsia_sesiiamy_ziomky_vydacha")}
    </AutoHideAlert>
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("ActionTypeList.typ_dii")} />
    </Datagrid>
  </List>
);
