import {
  Create,
  SimpleForm,
  NumberInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { Alert } from "@mui/material";

export const PhotoSessionCreate = () => (
  <Create title="Нова сесія зйомки">
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        Сесію зазвичай створює застосунок працівника разом із фото.
        Тут — ручний запис (координати місця зйомки).
      </Alert>

      <NumberInput source="latitude" label="Широта" validate={[required()]} fullWidth />
      <NumberInput source="longitude" label="Довгота" validate={[required()]} fullWidth />

      <ReferenceInput source="actionTypeId" reference="action-types">
        <SelectInput optionText="title" label="Тип дії" validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
