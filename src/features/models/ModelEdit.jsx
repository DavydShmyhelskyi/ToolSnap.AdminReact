import {
  Edit,
  SimpleForm,
  TextInput,
  ReferenceInput,
  SelectInput,
  required,
  AutocompleteInput,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { tr } from "../../i18n";

export const ModelEdit = () => (
  <Edit title={tr("ModelEdit.model")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput source="title" label={tr("ModelEdit.nazva_modeli")} validate={[required()]} fullWidth />

      <ReferenceInput source="brandId" reference="brands">
        <SearchSelect optionText="title" label={tr("ModelEdit.brend")} validate={[required()]} fullWidth />
      </ReferenceInput>

      {/* Тип — що це (дриль, молоток), підтип — чим працює. */}
      <ReferenceInput source="toolTypeId" reference="tool-types">
        <AutocompleteInput
          optionText="title"
          label={tr("ModelEdit.typ")}
          validate={[required()]}
          noOptionsText={tr("ModelEdit.nichoho_ne_znaideno")}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="toolSubtypeId" reference="tool-subtypes">
        <SelectInput
          optionText="title"
          label={tr("ModelEdit.pidtyp")}
          helperText={tr("ModelEdit.elektrychnyi_benzynovyi_abo_ruchnyi")}
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
