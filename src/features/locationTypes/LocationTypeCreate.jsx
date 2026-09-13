import { Create, SimpleForm, TextInput, required } from "react-admin";

export const LocationTypeCreate = () => (
  <Create title="Типи локацій: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Тип локації" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
