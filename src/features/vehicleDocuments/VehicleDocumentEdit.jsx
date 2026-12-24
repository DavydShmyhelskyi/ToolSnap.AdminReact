import { Edit, SimpleForm, TextInput, DateInput, ReferenceInput, SelectInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleDocumentEdit = () => (
  <Edit title={tr("VehicleDocumentEdit.dokument_tekhniky")} mutationMode="pessimistic">
    <SimpleForm>
      <ReferenceInput source="vehicleDocumentTypeId" reference="vehicle-document-types">
        <SelectInput
          optionText="title"
          label={tr("VehicleDocumentEdit.typ_dokumenta")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <TextInput source="number" label={tr("VehicleDocumentEdit.nomer")} fullWidth />
      <DateInput source="validFrom" label={tr("VehicleDocumentEdit.diie_z")} fullWidth />
      <DateInput source="validTo" label={tr("VehicleDocumentEdit.diie_do")} fullWidth />
    </SimpleForm>
  </Edit>
);
