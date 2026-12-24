import { Create, SimpleForm, TextInput, DateInput, ReferenceInput, SelectInput, required } from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { tr } from "../../i18n";

export const VehicleDocumentCreate = () => (
  <Create title={tr("VehicleDocumentCreate.novyi_dokument")}>
    <SimpleForm>
      <ReferenceInput source="vehicleId" reference="vehicles">
        <SearchSelect
          optionText="plateNumber"
          label={tr("VehicleDocumentCreate.tekhnika")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="vehicleDocumentTypeId" reference="vehicle-document-types">
        <SelectInput
          optionText="title"
          label={tr("VehicleDocumentCreate.typ_dokumenta")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <TextInput source="number" label={tr("VehicleDocumentCreate.nomer")} fullWidth />
      <DateInput source="validFrom" label={tr("VehicleDocumentCreate.diie_z")} fullWidth />
      <DateInput source="validTo" label={tr("VehicleDocumentCreate.diie_do")} fullWidth />
    </SimpleForm>
  </Create>
);
