import { Create, SimpleForm, TextInput, SelectInput, required } from "react-admin";
import { USAGE_UNIT_CHOICES } from "./usageUnits";

export const VehicleCategoryCreate = () => (
  <Create title="Нова категорія техніки">
    <SimpleForm>
      <TextInput
        source="title"
        label="Назва категорії"
        helperText="Напр.: бус, вантажівка, причіп, екскаватор"
        validate={[required()]}
        fullWidth
      />
      <SelectInput
        source="usageUnit"
        label="Одиниця напрацювання"
        choices={USAGE_UNIT_CHOICES}
        defaultValue="Kilometers"
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
