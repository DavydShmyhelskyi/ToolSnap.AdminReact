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

const VehicleDocumentTypeListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleDocumentTypeList.dodaty_typ")} />
    <ExportButton filename="typy-dokumentiv" />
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

const filters = [
  <SearchInput source="q" alwaysOn placeholder={tr("VehicleDocumentTypeList.poshuk")} key="q" />,
];

export const VehicleDocumentTypeList = () => (
  <List
    pagination={<ListPagination />}
    actions={<VehicleDocumentTypeListActions />}
    filters={filters}
    title={tr("VehicleDocumentTypeList.typy_dokumentiv")}
  >
    <Datagrid rowClick={useDictionaryRowClick()} bulkActionButtons={false} size="small">
      <RowNumberField label={<HiddenLabel id="number" />} />
      <TextField source="title" label={tr("VehicleDocumentTypeList.typ_dokumenta")} />
      <CompanyEntryButtons label={<HiddenLabel id="actions" />} textAlign="right" />
    </Datagrid>
  </List>
);
