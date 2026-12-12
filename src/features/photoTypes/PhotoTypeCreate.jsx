import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const PhotoTypeCreate = () => (
  <Create title={tr("PhotoTypeCreate.typy_foto_novyi_zapys")}>
    <SimpleForm>
      <TextInput source="title" label={tr("PhotoTypeCreate.typ_foto")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
