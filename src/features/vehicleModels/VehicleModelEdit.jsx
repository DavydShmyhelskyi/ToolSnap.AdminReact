import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { tr } from "../../i18n";

// Назва моделі унікальна в межах пари «бренд + категорія».
export const VehicleModelEdit = () => (
  <Edit title={tr("VehicleModelEdit.model_tekhniky")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("VehicleModelEdit.nazva_modeli")} validate={[required()]} fullWidth />

      <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
        <SelectInput optionText="title" label={tr("VehicleModelEdit.brend")} validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
        <SelectInput optionText="title" label={tr("VehicleModelEdit.katehoriia")} validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
