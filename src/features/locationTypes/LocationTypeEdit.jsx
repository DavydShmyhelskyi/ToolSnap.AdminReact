import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const LocationTypeEdit = () => (
  <Edit title={tr("LocationTypeEdit.typ_lokatsii")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("LocationTypeEdit.typ_lokatsii")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
