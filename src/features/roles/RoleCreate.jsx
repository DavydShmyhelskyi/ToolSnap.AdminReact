import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const RoleCreate = () => (
  <Create title={tr("RoleCreate.roli_novyi_zapys")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("RoleCreate.rol")}
        validate={[required()]}
        fullWidth
        helperText={tr("RoleCreate.panel_rozrizniaie_vlasnyka_administratora")}
      />
    </SimpleForm>
  </Create>
);
