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
import { SearchSelect } from "../../components/SearchSelect";
import { useClearMismatch } from "../../components/useClearMismatch";
import { tr } from "../../i18n";
import { SessionSummary } from "../photoSessions/SessionFields";

// Модель фільтруємо категорією та брендом — сервер відхилить модель,
// що належить іншому типу.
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
        label={tr("DetectedToolCreate.model")}
        helperText={tr("DetectedToolCreate.porozhno_zapyshetsia_iak_model")}
        fullWidth
      />
    </ReferenceInput>
  );
};

export const DetectedToolCreate = () => (
  <Create title={tr("DetectedToolCreate.ruchnyi_zapys_rozpiznavannia")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("DetectedToolCreate.zazvychai_tsi_zapysy_stvoriuie")}
      </Alert>

      <ReferenceInput
        source="photoSessionId"
        reference="photo-sessions"
        perPage={200}
        sort={{ field: "createdAt", order: "DESC" }}
      >
        <SelectInput
          optionText={<SessionSummary />}
          label={tr("DetectedToolCreate.sesiia_ziomky")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label={tr("DetectedToolCreate.typ")}
          validate={[required()]}
          noOptionsText={tr("DetectedToolCreate.nichoho_ne_znaideno")}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="brandId" reference="brands">
        <SearchSelect optionText="title" label={tr("DetectedToolCreate.brend")} fullWidth />
      </ReferenceInput>

      <ModelInput />

      <TextInput source="serialNumber" label={tr("DetectedToolCreate.seriinyi_nomer")} fullWidth />

      <NumberInput
        source="confidence"
        label={tr("DetectedToolCreate.vpevnenist_0_1")}
        min={0}
        max={1}
        step={0.05}
        defaultValue={1}
        validate={[required()]}
        fullWidth
      />

      <BooleanInput source="redFlagged" label={tr("DetectedToolCreate.vydymi_poshkodzhennia")} />
    </SimpleForm>
  </Create>
);
