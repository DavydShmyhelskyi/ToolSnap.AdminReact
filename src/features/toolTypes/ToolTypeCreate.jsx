import { Create, SimpleForm, TextInput, required } from "react-admin";

export const ToolTypeCreate = () => (
  <Create title="Нова категорія">
    <SimpleForm>
      <TextInput
        source="title"
        label="Назва категорії"
        helperText="Напр.: електроінструмент, бензоінструмент, ручний інструмент"
        validate={[required()]}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
