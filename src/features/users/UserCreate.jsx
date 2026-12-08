import {
  Create,
  SimpleForm,
  TextInput,
  PasswordInput,
  BooleanInput,
  required,
  email,
  minLength,
} from "react-admin";
import { RoleSelect } from "./RoleSelect";

export const UserCreate = () => (
  <Create title="Новий працівник">
    <SimpleForm>
      <TextInput source="fullName" label="ПІБ" validate={[required()]} fullWidth />
      <TextInput source="email" label="Пошта" validate={[required(), email()]} fullWidth />

      <RoleSelect />

      {/* Сервер очікує саме password (не хеш) — хешування на його боці. */}
      <PasswordInput
        source="password"
        label="Пароль"
        validate={[required(), minLength(6)]}
        fullWidth
      />

      <BooleanInput source="isActive" label="Активний" defaultValue={true} />
    </SimpleForm>
  </Create>
);
