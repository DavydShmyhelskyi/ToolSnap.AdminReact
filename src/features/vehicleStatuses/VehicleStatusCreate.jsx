import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleStatusCreate = () => (
  <Create title={tr("VehicleStatusCreate.statusy_tekhniky_novyi_zapys")}>
    <SimpleForm>
      <TextInput source="title" label={tr("VehicleStatusCreate.status")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
