import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const RoleEdit = () => (
  <Edit title="Роль" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Роль" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
