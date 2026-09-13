import {
  Create,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { Alert } from "@mui/material";

// Сервер вимагає бренд і категорію: саме модель визначає тип та бренд
// інструмента (у tools власних brand_id/tool_type_id більше немає).
export const ModelCreate = () => (
  <Create title="Нова модель">
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        Назва моделі унікальна в межах пари «бренд + категорія»: «GSB 13 RE»
        від Bosch і від Makita — це дві різні моделі.
      </Alert>

      <TextInput source="title" label="Назва моделі" validate={[required()]} fullWidth />

      <ReferenceInput source="brandId" reference="brands">
        <SelectInput optionText="title" label="Бренд" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="toolTypeId" reference="tool-types">
        <SelectInput optionText="title" label="Категорія" validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
