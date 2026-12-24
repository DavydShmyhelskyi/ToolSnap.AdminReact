import { Edit, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleDocumentTypeEdit = () => (
  <Edit title={tr("VehicleDocumentTypeEdit.typ_dokumenta")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("VehicleDocumentTypeEdit.typ_dokumenta")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
