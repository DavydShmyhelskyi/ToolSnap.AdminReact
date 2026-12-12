import { Create, SimpleForm, TextInput, required } from "react-admin";

export const RoleCreate = () => (
  <Create title="Ролі: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Роль" validate={[required()]} fullWidth
        helperText="Панель розрізняє власника, адміністратора й робітника (utils/roles.js)." />
    </SimpleForm>
  </Create>
);
