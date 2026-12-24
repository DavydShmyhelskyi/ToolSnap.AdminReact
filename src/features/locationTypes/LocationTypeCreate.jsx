import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const LocationTypeCreate = () => (
  <Create title={tr("LocationTypeCreate.typy_lokatsii_novyi_zapys")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("LocationTypeCreate.typ_lokatsii")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
