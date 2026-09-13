import {
  Create,
  SimpleForm,
  TextInput,
  PasswordInput,
  BooleanInput,
  ReferenceInput,
  SelectInput,
  required,
  email,
  minLength,
} from "react-admin";

export const UserCreate = () => (
  <Create title="Новий працівник">
    <SimpleForm>
      <TextInput source="fullName" label="ПІБ" validate={[required()]} fullWidth />
      <TextInput source="email" label="Пошта" validate={[required(), email()]} fullWidth />

      <ReferenceInput source="roleId" reference="roles">
        <SelectInput optionText="title" label="Роль" validate={[required()]} fullWidth />
      </ReferenceInput>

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
