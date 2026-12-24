import { Edit, SimpleForm, TextInput, SelectInput, required } from "react-admin";
import { USAGE_UNIT_CHOICES } from "./usageUnits";
import { tr } from "../../i18n";

export const VehicleCategoryEdit = () => (
  <Edit title={tr("VehicleCategoryEdit.katehoriia_tekhniky")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("VehicleCategoryEdit.nazva_katehorii")}
        validate={[required()]}
        fullWidth
      />
      <SelectInput
        source="usageUnit"
        label={tr("VehicleCategoryEdit.odynytsia_napratsiuvannia")}
        choices={USAGE_UNIT_CHOICES}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
