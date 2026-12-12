import {
  Edit,
  TabbedForm,
  FormTab,
  TextInput,
  NumberInput,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
  AutocompleteInput,
  useGetOne,
} from "react-admin";
import { useEffect } from "react";
import { useWatch, useFormContext } from "react-hook-form";
import { Alert } from "@mui/material";

// Модель показуємо лише ту, що відповідає обраній категорії та бренду:
// сервер відхилить інструмент, чия модель належить іншому типу/бренду.
const ModelInput = () => {
  const toolTypeId = useWatch({ name: "toolTypeId" });
  const brandId = useWatch({ name: "brandId" });
  const modelId = useWatch({ name: "modelId" });
  const { setValue } = useFormContext();
  const { data: model } = useGetOne("models", { id: modelId }, { enabled: Boolean(modelId) });

  // Після зміни типу чи бренду стара модель уже не підходить: прибираємо її,
  // і сервер візьме узагальнену модель нового типу.
  useEffect(() => {
    if (!model || model.id !== modelId) return;
    const mismatch =
      (toolTypeId && model.toolTypeId !== toolTypeId) ||
      (brandId && model.brandId !== brandId);
    if (mismatch) setValue("modelId", null, { shouldDirty: true });
  }, [model, modelId, toolTypeId, brandId, setValue]);

  const filter = {};
  if (toolTypeId) filter.toolTypeId = toolTypeId;
  if (brandId) filter.brandId = brandId;

  return (
    <ReferenceInput source="modelId" reference="models" filter={filter}>
      <SelectInput
        optionText="title"
        label="Модель"
        helperText="Список обмежений обраною категорією та брендом"
        fullWidth
      />
    </ReferenceInput>
  );
};

export const ToolEdit = () => (
  <Edit title="Інструмент" mutationMode="pessimistic">
    <TabbedForm>
      <FormTab label="Основне">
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
      </FormTab>

      <FormTab label="Вартість та облік">
        <Alert severity="info" sx={{ mb: 2 }}>
          Ціна потрібна для оцінки збитку, якщо інструмент втрачено або пошкоджено.
          Поле обов'язково лишається у формі: сервер приймає повний PUT і без нього
          обнулив би ціну.
        </Alert>

        <NumberInput
          source="price"
          label="Ціна придбання, ₴"
          min={0}
          step={100}
          helperText="Використовується у звіті «Оцінка втрат» (ціна мінус зношення)"
          fullWidth
        />

        <DateTimeInput source="createdAt" label="Створено" disabled fullWidth />
      </FormTab>
    </TabbedForm>
  </Edit>
);
