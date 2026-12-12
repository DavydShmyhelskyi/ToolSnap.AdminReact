import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const BrandEdit = () => (
  <Edit title={tr("BrandEdit.brend")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("BrandEdit.brend")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
