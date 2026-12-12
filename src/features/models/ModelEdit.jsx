import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
  AutocompleteInput,
} from "react-admin";

export const ModelEdit = () => (
  <Edit title="Модель" mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label="Назва моделі" validate={[required()]} fullWidth />

      <ReferenceInput source="brandId" reference="brands">
        <SelectInput optionText="title" label="Бренд" validate={[required()]} fullWidth />
      </ReferenceInput>

      {/* Тип — що це (дриль, молоток), підтип — чим працює. */}
      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label="Тип"
          validate={[required()]}
          noOptionsText="Нічого не знайдено"
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="toolSubtypeId" reference="tool-subtypes">
        <SelectInput
          optionText="title"
          label="Підтип"
          helperText="Електричний, бензиновий або ручний"
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
