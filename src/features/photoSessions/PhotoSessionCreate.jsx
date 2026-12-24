import { Create, SimpleForm, NumberInput, ReferenceInput, SelectInput, required } from "react-admin";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

export const PhotoSessionCreate = () => (
  <Create title={tr("PhotoSessionCreate.nova_sesiia_ziomky")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("PhotoSessionCreate.sesiiu_zazvychai_stvoriuie_zastosunok")}
      </Alert>

      <NumberInput
        source="latitude"
        label={tr("PhotoSessionCreate.shyrota")}
        validate={[required()]}
        fullWidth
      />
      <NumberInput
        source="longitude"
        label={tr("PhotoSessionCreate.dovhota")}
        validate={[required()]}
        fullWidth
      />

      <ReferenceInput source="actionTypeId" reference="action-types">
        <SelectInput
          optionText="title"
          label={tr("PhotoSessionCreate.typ_dii")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Create>
);
