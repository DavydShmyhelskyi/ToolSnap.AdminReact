import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const VehicleBrandEdit = () => (
  <Edit title="Бренд" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Бренд" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
