import { useState } from "react";
import {
  Create,
  SimpleForm,
  ReferenceInput,
  SelectInput,
  DateTimeInput,
  required,
  useNotify,
  useRedirect,
  useDataProvider,
} from "react-admin";
import { Alert, Box, Typography } from "@mui/material";
import { VehiclePlateSearch } from "../../components/VehiclePlateSearch";

/**
 * Закріплення техніки за водієм. Техніку обираємо пошуком за номером —
 * так само, як це робить водій у застосунку.
 */
export const VehicleAssignmentCreate = () => {
  const [vehicle, setVehicle] = useState(null);
  const notify = useNotify();
  const redirect = useRedirect();
  const dataProvider = useDataProvider();

  const save = async (values) => {
    if (!vehicle) {
      notify("Спершу оберіть техніку за номером", { type: "warning" });
      return;
    }

    try {
      await dataProvider.create("vehicle-assignments", {
        data: { ...values, vehicleId: vehicle.id },
      });
      notify("Техніку закріплено", { type: "success" });
      redirect("list", "vehicle-assignments");
    } catch (error) {
      notify(error.message || "Не вдалося закріпити техніку", { type: "error" });
    }
  };

  return (
    <Create title="Закріпити техніку">
      <SimpleForm onSubmit={save}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Причіп або агрегат закріплюється окремо — зчіпка оформлюється в розділі
          «Зчіпки».
        </Alert>

        <Box sx={{ width: "100%", mb: 2 }}>
          <VehiclePlateSearch onSelect={setVehicle} />
          {vehicle && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Обрано: <b>{vehicle.plateNumber ?? "без номера"}</b>
            </Typography>
          )}
        </Box>

        <ReferenceInput source="userId" reference="users">
          <SelectInput optionText="fullName" label="Водій" validate={[required()]} fullWidth />
        </ReferenceInput>

        <ReferenceInput source="takenLocationId" reference="locations">
          <SelectInput optionText="name" label="Локація видачі" validate={[required()]} fullWidth />
        </ReferenceInput>

        <DateTimeInput source="dueAt" label="Повернути до" fullWidth />
      </SimpleForm>
    </Create>
  );
};
