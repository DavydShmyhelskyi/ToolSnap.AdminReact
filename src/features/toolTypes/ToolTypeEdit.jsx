import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ToolTypeEdit = () => (
  <Edit title={tr("ToolTypeEdit.katehoriia")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("ToolTypeEdit.nazva_katehorii")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
