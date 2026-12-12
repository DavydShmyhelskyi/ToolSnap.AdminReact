import { Create, SimpleForm, TextInput, required } from "react-admin";
import { tr } from "../../i18n";

export const VehicleBrandCreate = () => (
  <Create title={tr("VehicleBrandCreate.brendy_tekhniky_novyi_zapys")}>
    <SimpleForm>
      <TextInput source="title" label={tr("VehicleBrandCreate.brend")} validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
