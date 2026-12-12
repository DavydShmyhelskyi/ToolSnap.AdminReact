import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const ToolStatusEdit = () => (
  <Edit title={tr("ToolStatusEdit.status")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("ToolStatusEdit.status")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
