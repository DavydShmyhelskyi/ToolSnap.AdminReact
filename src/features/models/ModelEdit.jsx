import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";

export const ModelEdit = () => (
  <Edit title="Модель" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Назва моделі" validate={[required()]} fullWidth />

      <ReferenceInput source="brandId" reference="brands">
        <SelectInput optionText="title" label="Бренд" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="toolTypeId" reference="tool-types">
        <SelectInput optionText="title" label="Категорія" validate={[required()]} fullWidth />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
