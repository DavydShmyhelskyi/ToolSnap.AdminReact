import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const ToolTypeEdit = () => (
  <Edit title="Категорія" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Назва категорії" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
