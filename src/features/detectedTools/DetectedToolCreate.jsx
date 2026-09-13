import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  BooleanInput,
  ReferenceInput,
  SelectInput,
  required,
  AutocompleteInput,
} from "react-admin";
import { Alert } from "@mui/material";
import { useWatch } from "react-hook-form";

// Модель фільтруємо категорією та брендом — сервер відхилить модель,
// що належить іншому типу.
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
        helperText="Порожньо — запишеться як «модель не розпізнано»"
        fullWidth
      />
    </ReferenceInput>
  );
};

export const DetectedToolCreate = () => (
  <Create title="Ручний запис розпізнавання">
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        Зазвичай ці записи створює сервер після обробки фото в Gemini.
        Ручне додавання потрібне лише для виправлень.
      </Alert>

      <ReferenceInput source="photoSessionId" reference="photo-sessions">
        <SelectInput optionText="id" label="Сесія зйомки" validate={[required()]} fullWidth />
      </ReferenceInput>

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

      <TextInput source="modelText" label="Що прочитав ШІ (текст моделі)" fullWidth />
      <TextInput source="serialNumber" label="Серійний номер" fullWidth />

      <NumberInput
        source="confidence"
        label="Впевненість (0–1)"
        min={0}
        max={1}
        step={0.05}
        defaultValue={1}
        validate={[required()]}
        fullWidth
      />

      <BooleanInput source="redFlagged" label="Видимі пошкодження" />
    </SimpleForm>
  </Create>
);
