import { Edit, SimpleForm, TextInput, required } from "react-admin";

export const VehicleDocumentTypeEdit = () => (
  <Edit title="Тип документа" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Тип документа" validate={[required()]} fullWidth />
    </SimpleForm>
  </Edit>
);
