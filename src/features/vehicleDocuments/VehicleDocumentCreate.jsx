import {
  Create,
  SimpleForm,
  TextInput,
  DateInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";

export const VehicleDocumentCreate = () => (
  <Create title="Новий документ">
    <SimpleForm>
      <ReferenceInput source="vehicleId" reference="vehicles">
        <SelectInput optionText="plateNumber" label="Техніка" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="vehicleDocumentTypeId" reference="vehicle-document-types">
        <SelectInput optionText="title" label="Тип документа" validate={[required()]} fullWidth />
      </ReferenceInput>

      <TextInput source="number" label="Номер" fullWidth />
      <DateInput source="validFrom" label="Діє з" fullWidth />
      <DateInput source="validTo" label="Діє до" fullWidth />
    </SimpleForm>
  </Create>
);
