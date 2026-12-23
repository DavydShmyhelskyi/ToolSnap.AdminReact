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
} from "react-admin";
import { FormToolbar } from "../../components/FormToolbar";
import { ToolMarkInput } from "../../components/ToolState";
import { SearchSelect } from "../../components/SearchSelect";
import { useClearMismatch } from "../../components/useClearMismatch";
import { useWatch } from "react-hook-form";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

// Модель показуємо лише ту, що відповідає обраній категорії та бренду:
// сервер відхилить інструмент, чия модель належить іншому типу/бренду.
const ModelInput = () => {
  const toolTypeId = useWatch({ name: "toolTypeId" });
  const brandId = useWatch({ name: "brandId" });
  useClearMismatch("models", "modelId", ["toolTypeId", "brandId"]);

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
    <TabbedForm toolbar={<FormToolbar />}>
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

        <ToolMarkInput />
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
