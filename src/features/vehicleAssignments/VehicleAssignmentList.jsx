import { useState } from "react";
import {
  List,
  Datagrid,
  TextField,
  DateField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  TopToolbar,
  CreateButton,
  useRecordContext,
  useListContext,
  useDataProvider,
  useGetList,
  useNotify,
  useRefresh,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField as MuiTextField,
} from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { ListPagination } from "../../components/ListPagination";
import { AttentionField } from "../../components/Attention";
import { col, dateTime } from "../../components/tableTokens";
import { canEditHere } from "../developer/company";
import { dateLocale, tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";
import { ThumbField } from "../../components/Thumb";
import { NarrowCards } from "../../components/NarrowCards";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";

const VehicleAssignmentListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("VehicleAssignmentList.zakripyty_tekhniku")} />
    <ExportButton filename="zakriplennya-tehniky" />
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

const AssignmentStateField = () => {
  const record = useRecordContext();
  if (!record) return null;

  if (record.returnedAt) return <StatusChip label={tr("VehicleAssignmentList.povernuto")} color="success" />;
  if (record.isOverdue) return <StatusChip label={tr("VehicleAssignmentList.prostrocheno")} color="error" />;
  return <StatusChip label={tr("VehicleAssignmentList.na_rukakh")} color="info" />;
};
AssignmentStateField.defaultProps = { label: tr("VehicleAssignmentList.stan") };

// Повернення техніки: сервер чекає локацію, куди її поставили.
const ReturnDialog = ({ record, onClose }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [locationId, setLocationId] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await dataProvider.patchAction(`vehicle-assignments/${record.id}/return`, {
        returnedLocationId: locationId,
      });
      notify(tr("VehicleAssignmentList.tekhniku_povernuto"), { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || tr("VehicleAssignmentList.ne_vdalosia_oformyty_povernennia"), {
        type: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tr("VehicleAssignmentList.povernennia_tekhniky")}</DialogTitle>
      <DialogContent>
        <LocationSelect value={locationId} onChange={setLocationId} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {tr("VehicleAssignmentList.skasuvaty")}
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy || !locationId}>
          {tr("VehicleAssignmentList.povernuty")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Простий селект локацій без ReferenceInput: діалог живе поза формою.
const LocationSelect = ({ value, onChange }) => {
  const { data: options } = useGetList("locations", {
    pagination: { page: 1, perPage: 500 },
    sort: { field: "name", order: "ASC" },
  });

  return (
    <MuiTextField
      select
      label={tr("VehicleAssignmentList.lokatsiia_povernennia")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      size="small"
      fullWidth
      sx={{ mt: 1 }}
    >
      {(options ?? []).map((location) => (
        <MenuItem key={location.id} value={location.id}>
          {location.name}
        </MenuItem>
      ))}
    </MuiTextField>
  );
};

const ReturnButton = () => {
  const record = useRecordContext();
  const [open, setOpen] = useState(false);

  if (!record || record.returnedAt || !canEditHere("fleet.assignments")) return null;

  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        {tr("VehicleAssignmentList.povernuty")}
      </Button>
      {open && <ReturnDialog record={record} onClose={() => setOpen(false)} />}
    </>
  );
};
ReturnButton.defaultProps = { label: tr("VehicleAssignmentList.diia") };

const filters = [
  <SelectInput
    source="attention"
    label={tr("VehicleAssignmentList.potrebuie_uvahy")}
    choices={[{ id: "yes", name: tr("VehicleAssignmentList.lyshe_z_poznachkamy") }]}
    emptyText={tr("VehicleAssignmentList.usi")}
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="state"
    label={tr("VehicleAssignmentList.stan")}
    emptyText={tr("VehicleAssignmentList.usi")}
    choices={[
      { id: "issued", name: tr("VehicleAssignmentList.na_rukakh") },
      { id: "overdue", name: tr("VehicleAssignmentList.prostrocheni") },
      { id: "returned", name: tr("VehicleAssignmentList.povernuti") },
    ]}
    key="state"
    alwaysOn
  />,
  <ReferenceInput
    source="userId"
    reference="users"
    label={tr("VehicleAssignmentList.vodii")}
    key="user"
    alwaysOn
  >
    <SearchSelect
      optionText="fullName"
      label={tr("VehicleAssignmentList.vodii")}
      emptyText={tr("VehicleAssignmentList.usi_vodii")}
    />
  </ReferenceInput>,
];

export const VehicleAssignmentList = () => {
  const narrow = useNarrowScreen();
  return (
    <List
      pagination={<ListPagination />}
      actions={<VehicleAssignmentListActions />}
      filters={filters}
      sort={{ field: "takenAt", order: "DESC" }}
      title={tr("VehicleAssignmentList.zakriplennia_tekhniky")}
    >
      {narrow ? (
        <NarrowCards
          photo={<ThumbField kind="vehicle" source="vehicleId" />}
          title={
            <ReferenceField source="vehicleId" reference="vehicles" link="show">
              <TextField source="plateNumber" emptyText={tr("VehicleAssignmentList.bez_nomera")} />
            </ReferenceField>
          }
          state={<AssignmentStateField />}
          actions={<ReturnButton />}
        >
          <ReferenceField source="userId" reference="users" link={false}>
            <TextField source="fullName" />
          </ReferenceField>
          {" · "}
          <DateField source="takenAt" {...dateTime(dateLocale())} />
        </NarrowCards>
      ) : (
        <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
          <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />

          <ReferenceField
            source="vehicleId"
            reference="vehicles"
            sortable={false}
            label={tr("VehicleAssignmentList.tekhnika")}
            link="edit"
            {...col("fit", "key")}
          >
            <TextField source="plateNumber" emptyText={tr("VehicleAssignmentList.bez_nomera")} />
          </ReferenceField>

          <ReferenceField
            source="userId"
            reference="users"
            sortable={false}
            label={tr("VehicleAssignmentList.vodii")}
            link={false}
          >
            <TextField source="fullName" />
          </ReferenceField>

          <AssignmentStateField label={tr("VehicleAssignmentList.stan")} />
          <DateField
            source="takenAt"
            label={tr("VehicleAssignmentList.zakripleno")}
            {...dateTime(dateLocale())}
          />
          <DateField
            source="dueAt"
            label={tr("VehicleAssignmentList.povernuty_do")}
            {...dateTime(dateLocale())}
            emptyText="—"
          />
          <DateField
            source="returnedAt"
            label={tr("VehicleAssignmentList.povernuto")}
            {...dateTime(dateLocale())}
            emptyText="—"
            {...col("fit", "minor")}
          />

          <ReturnButton label={tr("VehicleAssignmentList.diia")} />
          <AttentionField subjectType="vehicle_assignment" label={tr("VehicleAssignmentList.poznachky")} />
        </Datagrid>
      )}
    </List>
  );
};
