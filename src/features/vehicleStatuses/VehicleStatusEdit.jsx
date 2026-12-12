import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const VehicleStatusEdit = () => (
  <Edit title="Статус" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Статус" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
