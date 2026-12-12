import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ToolTypeCreate = () => (
  <Create title={tr("ToolTypeCreate.nova_katehoriia")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("ToolTypeCreate.nazva_katehorii")}
        helperText={tr("ToolTypeCreate.napr_elektroinstrument_benzoinstrument_ruchnyi")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
