import {
  Create,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
  AutocompleteInput,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

// Сервер вимагає бренд і категорію: саме модель визначає тип та бренд
// інструмента (у tools власних brand_id/tool_type_id більше немає).
export const ModelCreate = () => (
  <Create title={tr("ModelCreate.nova_model")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("ModelCreate.nazva_modeli_unikalna_v")}
      </Alert>

      <TextInput source="title" label={tr("ModelCreate.nazva_modeli")} validate={[required()]} fullWidth />

      <ReferenceInput source="brandId" reference="brands">
        <SearchSelect optionText="title" label={tr("ModelCreate.brend")} validate={[required()]} fullWidth />
      </ReferenceInput>

      {/* Тип — що це (дриль, молоток), підтип — чим працює. */}
      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label={tr("ModelCreate.typ")}
          validate={[required()]}
          noOptionsText={tr("ModelCreate.nichoho_ne_znaideno")}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="toolSubtypeId" reference="tool-subtypes">
        <SelectInput
          optionText="title"
          label={tr("ModelCreate.pidtyp")}
          helperText={tr("ModelCreate.elektrychnyi_benzynovyi_abo_ruchnyi")}
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
