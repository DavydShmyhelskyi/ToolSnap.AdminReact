import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const ActionTypeEdit = () => (
  <Edit title="Тип дії" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Тип дії" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
