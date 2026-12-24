import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
} from "react-admin";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const VehicleStatusListActions = () => (
  <TopToolbar>
    <ExportButton filename="statusy-tehniky" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder={tr("VehicleStatusList.poshuk")} key="q" />];

export const VehicleStatusList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleStatusListActions />}
    filters={filters}
    title={tr("VehicleStatusList.statusy_tekhniky")}
  >
    <Datagrid rowClick={false} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("VehicleStatusList.status")} />
    </Datagrid>
  </List>
);
