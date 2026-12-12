import { Create, SimpleForm, TextInput, required } from "react-admin";

export const VehicleBrandCreate = () => (
  <Create title="Бренди техніки: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Бренд" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
