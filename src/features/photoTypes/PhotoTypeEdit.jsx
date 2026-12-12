import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const PhotoTypeEdit = () => (
  <Edit title={tr("PhotoTypeEdit.typ_foto")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("PhotoTypeEdit.typ_foto")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
