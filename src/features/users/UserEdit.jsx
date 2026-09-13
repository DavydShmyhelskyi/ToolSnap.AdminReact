import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
  email,
} from "react-admin";
import { Alert } from "@mui/material";

// PUT /users/{id} приймає лише ПІБ, пошту й роль. Активність, підтвердження
// пошти та пароль змінюються окремими ендпоінтами, тому тут їх не редагуємо.
export const UserEdit = () => (
  <Edit title="Працівник" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="fullName" label="ПІБ" validate={[required()]} fullWidth />
      <TextInput source="email" label="Пошта" validate={[required(), email()]} fullWidth />

      <ReferenceInput source="roleId" reference="roles">
        <SelectInput optionText="title" label="Роль" validate={[required()]} fullWidth />
      </ReferenceInput>

      <DateTimeInput source="createdAt" label="Створено" disabled fullWidth />

      <Alert severity="info">
        Зміна пароля та активація/деактивація — окремі дії сервера
        (/users/{"{id}"}/change-password, /activate, /deactivate).
      </Alert>
    </SimpleForm>
  </Edit>
);
