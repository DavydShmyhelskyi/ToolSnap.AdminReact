import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ActionTypeCreate = () => (
  <Create title={tr("ActionTypeCreate.typy_dii_novyi_zapys")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("ActionTypeCreate.typ_dii")}
        validate={[required()]}
        fullWidth
        helperText={tr("ActionTypeCreate.vykorystovuiutsia_sesiiamy_ziomky_vydacha")}
      />
    </SimpleForm>
  </Create>
);
