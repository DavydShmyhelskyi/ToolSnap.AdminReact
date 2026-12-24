import { Create, SimpleForm, ReferenceInput, DateTimeInput, required } from "react-admin";
import { DetectionSelect, SearchSelect, ToolSelect } from "../../components/SearchSelect";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

export const ToolAssignmentCreate = () => (
  <Create title={tr("ToolAssignmentCreate.vydacha_instrumenta")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("ToolAssignmentCreate.zazvychai_vydachu_oformliuie_pratsivnyk")}
      </Alert>

      <ToolSelect
        source="toolId"
        label={tr("ToolAssignmentCreate.instrument")}
        validate={[required()]}
        fullWidth
      />

      <ReferenceInput source="userId" reference="users">
        <SearchSelect
          optionText="fullName"
          label={tr("ToolAssignmentCreate.pratsivnyk")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="takenLocationId" reference="locations">
        <SearchSelect
          optionText="name"
          label={tr("ToolAssignmentCreate.lokatsiia_vydachi")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <DetectionSelect
        source="takenDetectedToolId"
        label={tr("ToolAssignmentCreate.detektsiia_pry_vydachi")}
        validate={[required()]}
        fullWidth
      />

      <DateTimeInput source="dueAt" label={tr("ToolAssignmentCreate.povernuty_do")} fullWidth />
    </SimpleForm>
  </Create>
);
