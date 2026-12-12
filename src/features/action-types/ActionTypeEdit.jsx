import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ActionTypeEdit = () => (
  <Edit title={tr("ActionTypeEdit.typ_dii")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("ActionTypeEdit.typ_dii")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
