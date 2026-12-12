import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  DateTimeInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { MAINTENANCE_KIND_CHOICES } from "./maintenanceKinds";

export const VehicleMaintenanceCreate = () => (
  <Create title="Новий запис ТО">
    <SimpleForm>
      <ReferenceInput source="vehicleId" reference="vehicles">
        <SelectInput optionText="plateNumber" label="Техніка" validate={[required()]} fullWidth />
      </ReferenceInput>

      <SelectInput
        source="kind"
        label="Вид робіт"
        choices={MAINTENANCE_KIND_CHOICES}
        defaultValue="Scheduled"
        validate={[required()]}
        fullWidth
      />

      <DateTimeInput source="performedAt" label="Виконано" validate={[required()]} fullWidth />

      <NumberInput
        source="usageAtEvent"
        label="Пробіг / мотогодини на момент робіт"
        min={0}
        helperText="З цих значень рахується поточне напрацювання техніки"
        fullWidth
      />

      <NumberInput source="cost" label="Вартість, ₴" min={0} step={100} fullWidth />
      <TextInput source="note" label="Примітка" multiline fullWidth />

      <DateTimeInput source="nextDueAt" label="Наступне ТО (дата)" fullWidth />
      <NumberInput source="nextDueUsage" label="Наступне ТО (напрацювання)" min={0} fullWidth />
    </SimpleForm>
  </Create>
);
