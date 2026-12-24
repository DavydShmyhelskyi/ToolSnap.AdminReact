import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ToolStatusCreate = () => (
  <Create title={tr("ToolStatusCreate.statusy_instrumentu_novyi_zapys")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("ToolStatusCreate.status")}
        validate={[required()]}
        fullWidth
        helperText={tr("ToolStatusCreate.napr_dostupnyi_vykorystovuietsia_na")}
      />
    </SimpleForm>
  </Create>
);
