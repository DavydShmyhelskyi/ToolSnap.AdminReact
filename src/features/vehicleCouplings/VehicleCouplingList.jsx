import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  ReferenceField,
  ReferenceInput,
  SimpleForm,
  TopToolbar,
  useRecordContext,
  useListContext,
  useDataProvider,
  useNotify,
  useRefresh,
  useTranslate,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Box, Button, Dialog, DialogContent, DialogTitle } from "@mui/material";
import LinkOffRoundedIcon from "@mui/icons-material/LinkOffRounded";
import AddLinkRoundedIcon from "@mui/icons-material/AddLinkRounded";
import { ExportButton } from "../../components/ExportButton";
import { TableDateField } from "../../components/TableDateField";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { canEditHere } from "../developer/company";
import { tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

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
    <StatusChip label={tr("VehicleCouplingList.rozchepleno")} color="default" />
  ) : (
    <StatusChip label={tr("VehicleCouplingList.aktyvna")} color="success" />
  );
};
CouplingStateField.defaultProps = { label: tr("VehicleCouplingList.stan") };

// Нова зчіпка: тягач + причіп. Обидві одиниці лишаються самостійними.
const CoupleDialog = ({ onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const translate = useTranslate();

  const [busy, setBusy] = useState(false);

  const save = async (values) => {
    setBusy(true);
    try {
      await dataProvider.create("vehicle-couplings", { data: values });
      notify(tr("VehicleCouplingList.zchipku_stvoreno"), { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || tr("VehicleCouplingList.ne_vdalosia_stvoryty_zchipku"), { type: "error" });
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("VehicleCouplingList.zchepyty_tekhniku")}</DialogTitle>
      <DialogContent>
        <SimpleForm onSubmit={save} toolbar={false} sx={{ p: 0 }}>
          <ReferenceInput source="tractorVehicleId" reference="vehicles">
            <SearchSelect optionText="plateNumber" label={tr("VehicleCouplingList.tiahach")} fullWidth />
          </ReferenceInput>

          <ReferenceInput source="trailerVehicleId" reference="vehicles">
            <SearchSelect
              optionText="plateNumber"
              label={tr("VehicleCouplingList.prychip_ahrehat")}
              fullWidth
            />
          </ReferenceInput>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, width: "100%" }}>
            <Button onClick={onClose} disabled={busy}>
              {translate("ra.action.cancel")}
            </Button>
            <Button type="submit" variant="contained" disabled={busy}>
              {tr("VehicleCouplingList.zchepyty")}
            </Button>
          </Box>
        </SimpleForm>
      </DialogContent>
    </Dialog>
  );
};

const CouplingActions = () => {
  const [open, setOpen] = useState(false);

  return (
    <TopToolbar>
      {canEditHere("fleet.couplings") && (
        <Button size="small" startIcon={<AddLinkRoundedIcon />} onClick={() => setOpen(true)}>
          {tr("VehicleCouplingList.zchepyty")}
        </Button>
      )}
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

  if (!record || record.uncoupledAt || !canEditHere("fleet.couplings")) return null;

  const uncouple = async () => {
    try {
      await dataProvider.patchAction(`vehicle-couplings/${record.id}/uncouple`, {});
      notify(tr("VehicleCouplingList.rozchepleno"), { type: "success" });
      refresh();
    } catch (error) {
      notify(error.message || tr("VehicleCouplingList.ne_vdalosia_rozchepyty"), { type: "error" });
    }
  };

  return (
    <Button size="small" startIcon={<LinkOffRoundedIcon />} onClick={uncouple}>
      {tr("VehicleCouplingList.rozchepyty")}
    </Button>
  );
};
UncoupleButton.defaultProps = { label: tr("VehicleCouplingList.diia") };

export const VehicleCouplingList = () => (
  <List
    pagination={<ListPagination />}
    actions={<CouplingActions />}
    sort={{ field: "coupledAt", order: "DESC" }}
    title={tr("VehicleCouplingList.zchipky")}
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField label={<HiddenLabel id="number" />} />

      <ReferenceField
        source="tractorVehicleId"
        reference="vehicles"
        sortable={false}
        label={tr("VehicleCouplingList.tiahach")}
        link="edit"
      >
        <TextField source="plateNumber" emptyText={tr("VehicleCouplingList.bez_nomera")} />
      </ReferenceField>

      <ReferenceField
        source="trailerVehicleId"
        reference="vehicles"
        sortable={false}
        label={tr("VehicleCouplingList.prychip_ahrehat")}
        link="edit"
      >
        <TextField source="plateNumber" emptyText={tr("VehicleCouplingList.bez_nomera")} />
      </ReferenceField>

      <CouplingStateField label={tr("VehicleCouplingList.stan")} />
      <TableDateField source="coupledAt" label={tr("VehicleCouplingList.zchepleno")} />
      <TableDateField source="uncoupledAt" label={tr("VehicleCouplingList.rozchepleno")} emptyText="—" />

      <UncoupleButton label={tr("VehicleCouplingList.diia")} />
    </Datagrid>
  </List>
);
