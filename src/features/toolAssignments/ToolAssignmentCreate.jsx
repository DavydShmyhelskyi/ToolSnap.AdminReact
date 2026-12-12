import {
  Create,
  SimpleForm,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
} from "react-admin";
import { Alert } from "@mui/material";

export const ToolAssignmentCreate = () => (
  <Create title="Видача інструмента">
    <SimpleForm>
      <Alert severity="info" sx={{ mb: 2 }}>
        Зазвичай видачу оформлює працівник у застосунку (фото → розпізнавання →
        видача). Ця форма — для ручного запису, тому потрібна вже існуюча детекція.
      </Alert>

      <ReferenceInput source="toolId" reference="tools">
        <SelectInput optionText="serialNumber" label="Інструмент" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="userId" reference="users">
        <SelectInput optionText="fullName" label="Працівник" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="takenLocationId" reference="locations">
        <SelectInput optionText="name" label="Локація видачі" validate={[required()]} fullWidth />
      </ReferenceInput>

      <ReferenceInput source="takenDetectedToolId" reference="detected-tools">
        <SelectInput optionText="id" label="Детекція при видачі" validate={[required()]} fullWidth />
      </ReferenceInput>

      <DateTimeInput source="dueAt" label="Повернути до" fullWidth />
    </SimpleForm>
  </Create>
);
