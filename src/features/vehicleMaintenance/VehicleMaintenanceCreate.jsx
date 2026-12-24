import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  DateTimeInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { MAINTENANCE_KIND_CHOICES } from "./maintenanceKinds";
import { tr } from "../../i18n";

export const VehicleMaintenanceCreate = () => (
  <Create title={tr("VehicleMaintenanceCreate.novyi_zapys_to")}>
    <SimpleForm>
      <ReferenceInput source="vehicleId" reference="vehicles">
        <SearchSelect
          optionText="plateNumber"
          label={tr("VehicleMaintenanceCreate.tekhnika")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <SelectInput
        source="kind"
        label={tr("VehicleMaintenanceCreate.vyd_robit")}
        choices={MAINTENANCE_KIND_CHOICES}
        defaultValue="Scheduled"
        validate={[required()]}
        fullWidth
      />

      <DateTimeInput
        source="performedAt"
        label={tr("VehicleMaintenanceCreate.vykonano")}
        validate={[required()]}
        fullWidth
      />

      <NumberInput
        source="usageAtEvent"
        label={tr("VehicleMaintenanceCreate.probih_motohodyny_na_moment")}
        min={0}
        helperText={tr("VehicleMaintenanceCreate.z_tsykh_znachen_rakhuietsia")}
        fullWidth
      />

      <NumberInput
        source="cost"
        label={tr("VehicleMaintenanceCreate.vartist")}
        min={0}
        step={100}
        fullWidth
      />
      <TextInput source="note" label={tr("VehicleMaintenanceCreate.prymitka")} multiline fullWidth />

      <DateTimeInput source="nextDueAt" label={tr("VehicleMaintenanceCreate.nastupne_to_data")} fullWidth />
      <NumberInput
        source="nextDueUsage"
        label={tr("VehicleMaintenanceCreate.nastupne_to_napratsiuvannia")}
        min={0}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
