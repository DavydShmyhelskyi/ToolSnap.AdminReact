import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const BrandCreate = () => (
  <Create title={tr("BrandCreate.brendy_novyi_zapys")}>
    <SimpleForm>
      <TextInput source="title" label={tr("BrandCreate.brend")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
