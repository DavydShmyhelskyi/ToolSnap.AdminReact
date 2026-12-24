import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleDocumentTypeCreate = () => (
  <Create title={tr("VehicleDocumentTypeCreate.typy_dokumentiv_novyi_zapys")}>
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("VehicleDocumentTypeCreate.typ_dokumenta")}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
