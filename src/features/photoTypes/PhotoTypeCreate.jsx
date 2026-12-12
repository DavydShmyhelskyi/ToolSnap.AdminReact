import { Create, SimpleForm, TextInput, required } from "react-admin";

export const PhotoTypeCreate = () => (
  <Create title="Типи фото: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Тип фото" validate={[required()]} fullWidth />
    </SimpleForm>
  </Create>
);
