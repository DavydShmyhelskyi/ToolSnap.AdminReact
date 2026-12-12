import {
  Create,
  TabbedForm,
  FormTab,
  TextInput,
  NumberInput,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
} from "react-admin";
import { useWatch } from "react-hook-form";
import { Alert } from "@mui/material";

// Модель обмежена обраними категорією та брендом: сервер відхилить модель,
// що належить іншій категорії.
const VehicleModelInput = () => {
  const vehicleCategoryId = useWatch({ name: "vehicleCategoryId" });
  const vehicleBrandId = useWatch({ name: "vehicleBrandId" });

  const filter = {};
  if (vehicleCategoryId) filter.vehicleCategoryId = vehicleCategoryId;
  if (vehicleBrandId) filter.vehicleBrandId = vehicleBrandId;

  return (
    <ReferenceInput source="vehicleModelId" reference="vehicle-models" filter={filter}>
      <SelectInput
        optionText="title"
        label="Модель"
        helperText="Порожньо — запишеться узагальнена модель категорії"
        fullWidth
      />
    </ReferenceInput>
  );
};

export const VehicleCreate = () => (
  <Create title="Нова одиниця техніки">
    <TabbedForm>
      <FormTab label="Основне">
        <Alert severity="info" sx={{ mb: 2 }}>
          Причіп чи навісний агрегат реєструється як окрема одиниця — так його
          можна тримати в іншій локації й закріплювати окремо від тягача.
        </Alert>

        <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
          <SelectInput optionText="title" label="Категорія" validate={[required()]} fullWidth />
        </ReferenceInput>

        <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
          <SelectInput optionText="title" label="Бренд" fullWidth />
        </ReferenceInput>

        <VehicleModelInput />

        <ReferenceInput source="vehicleStatusId" reference="vehicle-statuses">
          <SelectInput optionText="title" label="Статус" validate={[required()]} fullWidth />
        </ReferenceInput>
      </FormTab>

      <FormTab label="Ідентифікація">
        <TextInput
          source="plateNumber"
          label="Держномер"
          helperText="Зберігається без пробілів у верхньому регістрі"
          fullWidth
        />
        <TextInput source="vin" label="VIN / заводський номер" fullWidth />
        <NumberInput source="yearMade" label="Рік випуску" min={1950} max={2100} fullWidth />
      </FormTab>

      <FormTab label="Вартість">
        <NumberInput
          source="price"
          label="Вартість, ₴"
          min={0}
          step={1000}
          helperText="Використовується у зведенні по автопарку"
          fullWidth
        />
      </FormTab>
    </TabbedForm>
  </Create>
);
