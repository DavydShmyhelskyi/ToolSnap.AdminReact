import { Create, SimpleForm, TextInput, required } from "react-admin";

export const ToolStatusCreate = () => (
  <Create title="Статуси інструменту: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Статус" validate={[required()]} fullWidth
        helperText="Напр.: доступний, використовується, на обслуговуванні, втрачений." />
    </SimpleForm>
  </Create>
);
