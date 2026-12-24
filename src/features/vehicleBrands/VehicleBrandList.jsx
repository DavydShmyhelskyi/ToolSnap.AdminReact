import {
  List,
  Datagrid,
  TextField,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { CompanyEntryButtons } from "../../components/CompanyEntryButtons";
import { useDictionaryRowClick } from "../../components/dictionaryRow";
import { ExportButton } from "../../components/ExportButton";

import { ListPagination } from "../../components/ListPagination";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const VehicleBrandListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleBrandList.dodaty_brend")} />
    <ExportButton filename="brendy-tehniky" />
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

const filters = [<SearchInput source="q" alwaysOn placeholder={tr("VehicleBrandList.poshuk")} key="q" />];

export const VehicleBrandList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleBrandListActions />}
    filters={filters}
    title={tr("VehicleBrandList.brendy_tekhniky")}
  >
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("VehicleBrandList.brend")} />
      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
