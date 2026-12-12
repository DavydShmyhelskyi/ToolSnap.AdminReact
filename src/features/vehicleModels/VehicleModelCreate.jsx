import {
  Create,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { Alert } from "@mui/material";

// Назва моделі унікальна в межах пари «бренд + категорія».
export const VehicleModelCreate = () => (
  <Create title="Нова модель техніки">
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        «Sprinter» у категорії «бус» і в категорії «фургон» — різні моделі.
      </Alert>

      <TextInput source="title" label="Назва моделі" validate={[required()]} fullWidth />

      <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
        <SelectInput optionText="title" label="Бренд" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
        <SelectInput optionText="title" label="Категорія" validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
