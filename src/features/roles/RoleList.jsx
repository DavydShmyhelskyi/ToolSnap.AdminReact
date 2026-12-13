import {
  List,
  Datagrid,
  FunctionField,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
} from "react-admin";
import { AutoHideAlert } from "../../components/AutoHideAlert";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { roleLabel } from "../../utils/roles";
import { HiddenLabel } from "../../components/ColumnLabel";

const RoleListActions = () => (
  <TopToolbar>
    <ExportButton filename="roli" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder={tr("RoleList.poshuk")} key="q" />];

export const RoleList = () => (
  <List pagination={<ListPagination />} actions={<RoleListActions />} filters={filters} title={tr("RoleList.roli")}>
    <AutoHideAlert severity="info" sx={{ mb: 2 }}>
      {tr("RoleList.panel_rozrizniaie_vlasnyka_administratora")}
    </AutoHideAlert>
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <FunctionField label={tr("RoleList.rol")} sortBy="title" render={(role) => roleLabel(role.title)} />
    </Datagrid>
  </List>
);
