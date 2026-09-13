import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";

// Назва моделі унікальна в межах пари «бренд + категорія».
export const VehicleModelEdit = () => (
  <Edit title="Модель техніки" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Назва моделі" validate={[required()]} fullWidth />

      <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
        <SelectInput optionText="title" label="Бренд" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
        <SelectInput optionText="title" label="Категорія" validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
