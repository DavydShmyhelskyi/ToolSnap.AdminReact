import { Create, SimpleForm, TextInput, required } from "react-admin";

export const BrandCreate = () => (
  <Create title="Бренди: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Бренд" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
