import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const RoleEdit = () => (
  <Edit title={tr("RoleEdit.rol")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("RoleEdit.rol")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
