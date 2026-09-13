import { Create, SimpleForm, TextInput, required } from "react-admin";

export const ActionTypeCreate = () => (
  <Create title="Типи дій: новий запис">
    <SimpleForm>
      <TextInput source="title" label="Тип дії" validate={[required()]} fullWidth
        helperText="Використовуються сесіями зйомки: видача, повернення, інвентаризація." />
    </SimpleForm>
  </Create>
);
