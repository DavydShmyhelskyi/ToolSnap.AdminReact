import {
  Edit,
  SimpleForm,
  TextInput,
  DateInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";

export const VehicleDocumentEdit = () => (
  <Edit title="Документ техніки" mutationMode="pessimistic">
    <SimpleForm>
      <ReferenceInput source="vehicleDocumentTypeId" reference="vehicle-document-types">
        <SelectInput optionText="title" label="Тип документа" validate={[required()]} fullWidth />
      </ReferenceInput>

      <TextInput source="number" label="Номер" fullWidth />
      <DateInput source="validFrom" label="Діє з" fullWidth />
      <DateInput source="validTo" label="Діє до" fullWidth />
    </SimpleForm>
  </Edit>
);
