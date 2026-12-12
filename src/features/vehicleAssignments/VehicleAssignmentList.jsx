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

const VehicleAssignmentListActions = () => (
  <TopToolbar>
    <CreateButton label="Закріпити техніку" />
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

  if (record.returnedAt) return <StatusChip label="Повернуто" color="success" />;
  if (record.isOverdue) return <StatusChip label="Прострочено" color="error" />;
  return <StatusChip label="На руках" color="info" />;
};
AssignmentStateField.defaultProps = { label: "Стан" };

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
      notify("Техніку повернуто", { type: "success" });
      refresh();
      onClose();
    } catch (error) {
      notify(error.message || "Не вдалося оформити повернення", { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Повернення техніки</DialogTitle>
      <DialogContent>
        <LocationSelect value={locationId} onChange={setLocationId} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Скасувати
        </Button>
        <Button onClick={submit} variant="contained" disabled={busy || !locationId}>
          Повернути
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
      label="Локація повернення"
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

  if (!record || record.returnedAt) return null;

  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Повернути
      </Button>
      {open && <ReturnDialog record={record} onClose={() => setOpen(false)} />}
    </>
  );
};
ReturnButton.defaultProps = { label: "Дія" };

const filters = [
  <SelectInput
    source="attention"
    label="Потребує уваги"
    choices={[{ id: "yes", name: "Лише з позначками" }]}
    emptyText="Усі"
    key="attention"
    alwaysOn
  />,
  <SelectInput
    source="state"
    label="Стан"
    emptyText="Усі"
    choices={[
      { id: "issued", name: "На руках" },
      { id: "overdue", name: "Прострочені" },
      { id: "returned", name: "Повернуті" },
    ]}
    key="state"
    alwaysOn
  />,
  <ReferenceInput source="userId" reference="users" label="Водій" key="user" alwaysOn>
    <SelectInput optionText="fullName" label="Водій" emptyText="Усі водії" />
  </ReferenceInput>,
];

export const VehicleAssignmentList = () => (
  <List pagination={<ListPagination />}
    actions={<VehicleAssignmentListActions />}
    filters={filters}
    sort={{ field: "takenAt", order: "DESC" }}
    title="Закріплення техніки"
  >
    <Datagrid bulkActionButtons={false} size="small" rowClick={false}>
      <RowNumberField />

      <ReferenceField source="vehicleId" reference="vehicles" label="Техніка" link="edit">
        <TextField source="plateNumber" emptyText="без номера" />
      </ReferenceField>

      <ReferenceField source="userId" reference="users" label="Водій" link={false}>
        <TextField source="fullName" />
      </ReferenceField>

      <AssignmentStateField label="Стан" />
      <DateField source="takenAt" label="Закріплено" showTime />
      <DateField source="dueAt" label="Повернути до" showTime emptyText="—" />
      <DateField source="returnedAt" label="Повернуто" showTime emptyText="—" />

      <ReturnButton label="Дія" />
      <AttentionField subjectType="vehicle_assignment" label="Позначки" />
    </Datagrid>
  </List>
);
