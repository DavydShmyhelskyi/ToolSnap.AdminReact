import {
  Create,
  SimpleForm,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
} from "react-admin";
import { Alert } from "@mui/material";
import { tr } from "../../i18n";

export const ToolAssignmentCreate = () => (
  <Create title={tr("ToolAssignmentCreate.vydacha_instrumenta")}>
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        {tr("ToolAssignmentCreate.zazvychai_vydachu_oformliuie_pratsivnyk")}
      </Alert>

      <ReferenceInput source="toolId" reference="tools">
        <SelectInput optionText="serialNumber" label={tr("ToolAssignmentCreate.instrument")} validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="userId" reference="users">
        <SelectInput optionText="fullName" label={tr("ToolAssignmentCreate.pratsivnyk")} validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="takenLocationId" reference="locations">
        <SelectInput optionText="name" label={tr("ToolAssignmentCreate.lokatsiia_vydachi")} validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="takenDetectedToolId" reference="detected-tools">
        <SelectInput optionText="id" label={tr("ToolAssignmentCreate.detektsiia_pry_vydachi")} validate={[required()]} fullWidth />
      </ReferenceInput>

      <DateTimeInput source="dueAt" label={tr("ToolAssignmentCreate.povernuty_do")} fullWidth />
    </SimpleForm>
  </Create>
);
