import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const PhotoTypeEdit = () => (
  <Edit title="Тип фото" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Тип фото" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
