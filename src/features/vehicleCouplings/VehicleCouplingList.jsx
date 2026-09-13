import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SimpleForm,
  TopToolbar,
  useRecordContext,
  useListContext,
  useDataProvider,
  useNotify,
  useRefresh,
} from "react-admin";
import { Button, Dialog, DialogContent, DialogTitle } from "@mui/material";
import LinkOffRoundedIcon from "@mui/icons-material/LinkOffRounded";
import AddLinkRoundedIcon from "@mui/icons-material/AddLinkRounded";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

const CouplingStateField = () => {
  const record = useRecordContext();
  if (!record) return null;
  return record.uncoupledAt ? (
    <StatusChip label="Розчеплено" color="default" />
  ) : (
    <StatusChip label="Активна" color="success" />
  );
};
CouplingStateField.defaultProps = { label: "Стан" };

// Нова зчіпка: тягач + причіп. Обидві одиниці лишаються самостійними.
const CoupleDialog = ({ onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();

  const save = async (values) => {
    try {
      await dataProvider.create("vehicle-couplings", { data: values });
      notify("Зчіпку створено", { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || "Не вдалося створити зчіпку", { type: "error" });
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Зчепити техніку</DialogTitle>
      <DialogContent>
        <SimpleForm onSubmit={save} toolbar={false} sx={{ p: 0 }}>
          <ReferenceInput source="tractorVehicleId" reference="vehicles">
            <SelectInput optionText="plateNumber" label="Тягач" fullWidth />
          </ReferenceInput>

          <ReferenceInput source="trailerVehicleId" reference="vehicles">
            <SelectInput optionText="plateNumber" label="Причіп / агрегат" fullWidth />
          </ReferenceInput>

          <Button type="submit" variant="contained" fullWidth>
            Зчепити
          </Button>
        </SimpleForm>
      </DialogContent>
    </Dialog>
  );
};

const CouplingActions = () => {
  const [open, setOpen] = useState(false);

  return (
    <TopToolbar>
      <Button size="small" startIcon={<AddLinkRoundedIcon />} onClick={() => setOpen(true)}>
        Зчепити
      </Button>
      <ExportButton filename="zchipky" />
      {open && <CoupleDialog onClose={() => setOpen(false)} />}
    </TopToolbar>
  );
};

const UncoupleButton = () => {
  const record = useRecordContext();
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();

  if (!record || record.uncoupledAt) return null;

  const uncouple = async () => {
    try {
      await dataProvider.patchAction(`vehicle-couplings/${record.id}/uncouple`, {});
      notify("Розчеплено", { type: "success" });
      refresh();
    } catch (error) {
      notify(error.message || "Не вдалося розчепити", { type: "error" });
    }
  };

  return (
    <Button size="small" startIcon={<LinkOffRoundedIcon />} onClick={uncouple}>
      Розчепити
    </Button>
  );
};
UncoupleButton.defaultProps = { label: "Дія" };

export const VehicleCouplingList = () => (
  <List pagination={<ListPagination />} actions={<CouplingActions />} sort={{ field: "coupledAt", order: "DESC" }} title="Зчіпки">
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="tractorVehicleId" reference="vehicles" label="Тягач" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <ReferenceField source="trailerVehicleId" reference="vehicles" label="Причіп / агрегат" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <CouplingStateField label="Стан" />
      <DateField source="coupledAt" label="Зчеплено" showTime />
      <DateField source="uncoupledAt" label="Розчеплено" showTime emptyText="—" />

      <UncoupleButton label="Дія" />
    </Datagrid>
  </List>
);
