import { Edit, SimpleForm, TextInput, SelectInput, required } from "react-admin";
import { USAGE_UNIT_CHOICES } from "./usageUnits";

export const VehicleCategoryEdit = () => (
  <Edit title="Категорія техніки" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Назва категорії" validate={[required()]} fullWidth />
      <SelectInput
        source="usageUnit"
        label="Одиниця напрацювання"
        choices={USAGE_UNIT_CHOICES}
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Edit>
);
