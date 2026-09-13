import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const LocationTypeEdit = () => (
  <Edit title="Тип локації" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Тип локації" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
