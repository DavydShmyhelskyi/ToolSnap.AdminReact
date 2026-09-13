import { Create, SimpleForm, TextInput, required } from "react-admin";

export const VehicleStatusCreate = () => (
  <Create title="Статуси техніки: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Статус" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
