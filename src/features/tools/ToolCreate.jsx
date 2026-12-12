import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  ReferenceInput,
  SelectInput,
  required,
  AutocompleteInput,
} from "react-admin";
import { useWatch } from "react-hook-form";

// Та сама логіка, що й у ToolEdit: моделі фільтруються обраною категорією/брендом.
const ModelInput = () => {
  const toolTypeId = useWatch({ name: "toolTypeId" });
  const brandId = useWatch({ name: "brandId" });

  const filter = {};
  if (toolTypeId) filter.toolTypeId = toolTypeId;
  if (brandId) filter.brandId = brandId;

  return (
    <ReferenceInput source="modelId" reference="models" filter={filter}>
      <SelectInput
        optionText="title"
        label="Модель"
        helperText="Якщо моделі немає — інструмент запишеться як «узагальнена модель» категорії"
        fullWidth
      />
    </ReferenceInput>
  );
};

export const ToolCreate = () => (
  <Create title="Новий інструмент">
    <SimpleForm>
      <TextInput source="serialNumber" label="Серійний номер" fullWidth />

      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label="Тип"
          validate={[required()]}
          noOptionsText="Нічого не знайдено"
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="brandId" reference="brands">
        <SelectInput optionText="title" label="Бренд" fullWidth />
      </ReferenceInput>

      <ModelInput />

      <ReferenceInput source="toolStatusId" reference="tool-statuses">
        <SelectInput optionText="title" label="Статус" validate={[required()]} fullWidth />
      </ReferenceInput>

      <NumberInput
        source="price"
        label="Ціна придбання, ₴"
        min={0}
        step={100}
        defaultValue={0}
        helperText="Знадобиться для оцінки збитку при втраті"
        fullWidth
      />
    </SimpleForm>
  </Create>
);
