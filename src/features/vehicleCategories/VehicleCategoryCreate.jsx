import { Create, SimpleForm, TextInput, SelectInput, required } from "react-admin";
import { USAGE_UNIT_CHOICES } from "./usageUnits";
import { tr } from "../../i18n";

export const VehicleCategoryCreate = () => (
  <Create title={tr("VehicleCategoryCreate.nova_katehoriia_tekhniky")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("VehicleCategoryCreate.nazva_katehorii")}
        helperText={tr("VehicleCategoryCreate.napr_bus_vantazhivka_prychip")}
        validate={[required()]}
        fullWidth
      />
      <SelectInput
        source="usageUnit"
        label={tr("VehicleCategoryCreate.odynytsia_napratsiuvannia")}
        choices={USAGE_UNIT_CHOICES}
        defaultValue="Kilometers"
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
