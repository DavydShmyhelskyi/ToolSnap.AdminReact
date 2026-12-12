import { Create, SimpleForm, TextInput, required } from "react-admin";

export const VehicleDocumentTypeCreate = () => (
  <Create title="Типи документів: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Тип документа" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
