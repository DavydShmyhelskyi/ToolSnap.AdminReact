import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleStatusEdit = () => (
  <Edit title={tr("VehicleStatusEdit.status")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("VehicleStatusEdit.status")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
