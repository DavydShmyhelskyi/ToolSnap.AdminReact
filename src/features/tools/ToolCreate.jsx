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
import { ToolMarkInput } from "../../components/ToolState";
import { SearchSelect } from "../../components/SearchSelect";
import { useWatch } from "react-hook-form";
import { useClearMismatch } from "../../components/useClearMismatch";
import { tr } from "../../i18n";

// Та сама логіка, що й у ToolEdit: моделі фільтруються обраною категорією/брендом.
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
        label={tr("ToolCreate.model")}
        helperText={tr("ToolCreate.iakshcho_modeli_nemaie_instrument")}
        fullWidth
      />
    </ReferenceInput>
  );
};

export const ToolCreate = () => (
  <Create title={tr("ToolCreate.novyi_instrument")}>
    <SimpleForm>
      <TextInput source="serialNumber" label={tr("ToolCreate.seriinyi_nomer")} fullWidth />

      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label={tr("ToolCreate.typ")}
          validate={[required()]}
          noOptionsText={tr("ToolCreate.nichoho_ne_znaideno")}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="brandId" reference="brands">
        <SearchSelect optionText="title" label={tr("ToolCreate.brend")} fullWidth />
      </ReferenceInput>

      <ModelInput />

      <ToolMarkInput />

      <NumberInput
        source="price"
        label={tr("ToolCreate.tsina_prydbannia")}
        min={0}
        step={100}
        defaultValue={0}
        helperText={tr("ToolCreate.znadobytsia_dlia_otsinky_zbytku")}
        fullWidth
      />
    </SimpleForm>
  </Create>
);
