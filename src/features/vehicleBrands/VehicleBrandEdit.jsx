import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleBrandEdit = () => (
  <Edit title={tr("VehicleBrandEdit.brend")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("VehicleBrandEdit.brend")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
