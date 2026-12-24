import { useState } from "react";
import {
  Create,
  SimpleForm,
  ReferenceInput,
  DateTimeInput,
  required,
  useNotify,
  useRedirect,
  useDataProvider,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Alert, Box, Typography } from "@mui/material";
import { VehiclePlateSearch } from "../../components/VehiclePlateSearch";
import { tr } from "../../i18n";

// Списану сервер не дасть узяти нікому; решту — дасть, але адміністратор має про це знати.
const WARNINGS = {
  written_off: ["error", "VehicleAssignmentCreate.written_off"],
  repair: ["warning", "VehicleAssignmentCreate.in_repair"],
  service: ["warning", "VehicleAssignmentCreate.in_service"],
};

const ConditionAlert = ({ mark }) => {
  const warning = WARNINGS[mark];
  if (!warning) return null;
  return (
    <Alert severity={warning[0]} sx={{ mt: 1 }}>
      {tr(warning[1])}
    </Alert>
  );
};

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
      notify(tr("VehicleAssignmentCreate.spershu_oberit_tekhniku_za"), { type: "warning" });
      return;
    }

    try {
      await dataProvider.create("vehicle-assignments", {
        data: { ...values, vehicleId: vehicle.id },
      });
      notify(tr("VehicleAssignmentCreate.tekhniku_zakripleno"), { type: "success" });
      redirect("list", "vehicle-assignments");
    } catch (error) {
      notify(error.message || tr("VehicleAssignmentCreate.ne_vdalosia_zakripyty_tekhniku"), {
        type: "error",
      });
    }
  };

  return (
    <Create title={tr("VehicleAssignmentCreate.zakripyty_tekhniku")}>
      <SimpleForm onSubmit={save}>
        <Alert severity="info" sx={{ mb: 2 }}>
          {tr("VehicleAssignmentCreate.prychip_abo_ahrehat_zakripliuietsia")}
        </Alert>

        <Box sx={{ width: "100%", mb: 2 }}>
          <VehiclePlateSearch onSelect={setVehicle} />
          {vehicle && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {tr("VehicleAssignmentCreate.obrano")}{" "}
              <b>{vehicle.plateNumber ?? tr("VehicleAssignmentCreate.bez_nomera")}</b>
            </Typography>
          )}
          {vehicle && <ConditionAlert mark={vehicle.mark} />}
        </Box>

        <ReferenceInput source="userId" reference="users">
          <SearchSelect
            optionText="fullName"
            label={tr("VehicleAssignmentCreate.vodii")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <ReferenceInput source="takenLocationId" reference="locations">
          <SearchSelect
            optionText="name"
            label={tr("VehicleAssignmentCreate.lokatsiia_vydachi")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <DateTimeInput source="dueAt" label={tr("VehicleAssignmentCreate.povernuty_do")} fullWidth />
      </SimpleForm>
    </Create>
  );
};
