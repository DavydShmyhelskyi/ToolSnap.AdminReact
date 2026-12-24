import {
  Edit,
  SimpleForm,
  TextInput,
  NumberInput,
  DateTimeInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { MAINTENANCE_KIND_CHOICES } from "./maintenanceKinds";
import { tr } from "../../i18n";

export const VehicleMaintenanceEdit = () => (
  <Edit title={tr("VehicleMaintenanceEdit.zapys_to")} mutationMode="pessimistic">
    <SimpleForm>
      <SelectInput
        source="kind"
        label={tr("VehicleMaintenanceEdit.vyd_robit")}
        choices={MAINTENANCE_KIND_CHOICES}
        defaultValue="Scheduled"
        validate={[required()]}
        fullWidth
      />

      <DateTimeInput
        source="performedAt"
        label={tr("VehicleMaintenanceEdit.vykonano")}
        validate={[required()]}
        fullWidth
      />

      <NumberInput
        source="usageAtEvent"
        label={tr("VehicleMaintenanceEdit.probih_motohodyny_na_moment")}
        min={0}
        helperText={tr("VehicleMaintenanceEdit.z_tsykh_znachen_rakhuietsia")}
        fullWidth
      />

      <NumberInput source="cost" label={tr("VehicleMaintenanceEdit.vartist")} min={0} step={100} fullWidth />
      <TextInput source="note" label={tr("VehicleMaintenanceEdit.prymitka")} multiline fullWidth />

      <DateTimeInput source="nextDueAt" label={tr("VehicleMaintenanceEdit.nastupne_to_data")} fullWidth />
      <NumberInput
        source="nextDueUsage"
        label={tr("VehicleMaintenanceEdit.nastupne_to_napratsiuvannia")}
        min={0}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
