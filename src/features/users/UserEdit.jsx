import {
  Edit,
  SimpleForm,
  TextInput,
  DateTimeInput,
  required,
} from "react-admin";
import { RoleSelect } from "./RoleSelect";
import { UserSecurity } from "./UserSecurity";
import { emailRules, phoneRules, usernameRules } from "./userFields";

// Порожнє поле означає «прибрати»: null сервер зрозумів би як «не змінювати».
const withClearedLogins = (data) => ({
  ...data,
  email: data.email ?? "",
  phone: data.phone ?? "",
  username: data.username ?? "",
});

export const UserEdit = () => (
  <Edit title="Працівник" mutationMode="pessimistic" transform={withClearedLogins}>
    <SimpleForm>
      <TextInput source="fullName" label="ПІБ" validate={[required()]} fullWidth />
      <TextInput source="username" label="Ім'я користувача (логін)" validate={usernameRules} fullWidth />
      <TextInput source="phone" label="Телефон" validate={phoneRules} fullWidth />
      <TextInput source="email" label="Пошта" validate={emailRules} fullWidth />

      <RoleSelect />

      <DateTimeInput source="createdAt" label="Створено" disabled fullWidth />

      <UserSecurity />
    </SimpleForm>
  </Edit>
);
