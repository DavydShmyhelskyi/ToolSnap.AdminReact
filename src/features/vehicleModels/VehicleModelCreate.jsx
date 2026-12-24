import { Create, SimpleForm, TextInput, ReferenceInput, required } from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

// Назва моделі унікальна в межах пари «бренд + категорія».
export const VehicleModelCreate = () => (
  <Create title={tr("VehicleModelCreate.nova_model_tekhniky")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("VehicleModelCreate.sprinter_u_katehorii_bus")}
      </Alert>

      <TextInput
        source="title"
        label={tr("VehicleModelCreate.nazva_modeli")}
        validate={[required()]}
        fullWidth
      />

      <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
        <SearchSelect
          optionText="title"
          label={tr("VehicleModelCreate.brend")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
        <SearchSelect
          optionText="title"
          label={tr("VehicleModelCreate.katehoriia")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
