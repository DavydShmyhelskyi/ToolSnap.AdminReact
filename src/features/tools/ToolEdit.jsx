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
import { SearchSelect } from "../../components/SearchSelect";
import { useEffect } from "react";
import { useWatch, useFormContext } from "react-hook-form";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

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
      <SearchSelect
        optionText="title"
        label={tr("ToolEdit.model")}
        helperText={tr("ToolEdit.spysok_obmezhenyi_obranoiu_katehoriieiu")}
        fullWidth
      />
    </ReferenceInput>
  );
};

export const ToolEdit = () => (
  <Edit title={tr("ToolEdit.instrument")} mutationMode="pessimistic">
    <TabbedForm>
      <FormTab label={tr("ToolEdit.osnovne")}>
        <TextInput source="serialNumber" label={tr("ToolEdit.seriinyi_nomer")} fullWidth />

        <ReferenceInput source="toolTypeId" reference="tool-types">
          <AutocompleteInput
            optionText="title"
            label={tr("ToolEdit.typ")}
            validate={[required()]}
            noOptionsText={tr("ToolEdit.nichoho_ne_znaideno")}
            fullWidth
          />
        </ReferenceInput>

        <ReferenceInput source="brandId" reference="brands">
          <SearchSelect optionText="title" label={tr("ToolEdit.brend")} fullWidth />
        </ReferenceInput>

        <ModelInput />

        <ReferenceInput source="toolStatusId" reference="tool-statuses">
          <SelectInput optionText="title" label={tr("ToolEdit.status")} validate={[required()]} fullWidth />
        </ReferenceInput>
      </FormTab>

      <FormTab label={tr("ToolEdit.vartist_ta_oblik")}>
        <Alert severity="info" sx={{ mb: 2 }}>
          {tr("ToolEdit.tsina_potribna_dlia_otsinky")}
        </Alert>

        <NumberInput
          source="price"
          label={tr("ToolEdit.tsina_prydbannia")}
          min={0}
          step={100}
          helperText={tr("ToolEdit.vykorystovuietsia_u_zviti_otsinka")}
          fullWidth
        />

        <DateTimeInput source="createdAt" label={tr("ToolEdit.stvoreno")} disabled fullWidth />
      </FormTab>
    </TabbedForm>
  </Edit>
);
