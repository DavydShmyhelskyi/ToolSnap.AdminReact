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
import { FormToolbar } from "../../components/FormToolbar";
import { SearchSelect } from "../../components/SearchSelect";
import { useWatch } from "react-hook-form";
import { Alert } from "@mui/material";
import { useClearMismatch } from "../../components/useClearMismatch";
import { tr } from "../../i18n";

// Модель обмежена обраними категорією та брендом: сервер відхилить модель,
// що належить іншій категорії.
const VehicleModelInput = () => {
  const vehicleCategoryId = useWatch({ name: "vehicleCategoryId" });
  const vehicleBrandId = useWatch({ name: "vehicleBrandId" });
  useClearMismatch("vehicle-models", "vehicleModelId", ["vehicleCategoryId", "vehicleBrandId"]);

  const filter = {};
  if (vehicleCategoryId) filter.vehicleCategoryId = vehicleCategoryId;
  if (vehicleBrandId) filter.vehicleBrandId = vehicleBrandId;

  return (
    <ReferenceInput source="vehicleModelId" reference="vehicle-models" filter={filter}>
      <SearchSelect
        optionText="title"
        label={tr("VehicleCreate.model")}
        helperText={tr("VehicleCreate.porozhno_zapyshetsia_uzahalnena_model")}
        fullWidth
      />
    </ReferenceInput>
  );
};

export const VehicleCreate = () => (
  <Create title={tr("VehicleCreate.nova_odynytsia_tekhniky")}>
    <TabbedForm toolbar={<FormToolbar />}>
      <FormTab label={tr("VehicleCreate.osnovne")}>
        <Alert severity="info" sx={{ mb: 2 }}>
          {tr("VehicleCreate.prychip_chy_navisnyi_ahrehat")}
        </Alert>

        <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
          <SearchSelect
            optionText="title"
            label={tr("VehicleCreate.katehoriia")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
          <SearchSelect optionText="title" label={tr("VehicleCreate.brend")} fullWidth />
        </ReferenceInput>

        <VehicleModelInput />

        <ReferenceInput source="vehicleStatusId" reference="vehicle-statuses">
          <SelectInput
            optionText="title"
            label={tr("VehicleCreate.status")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>
      </FormTab>

      <FormTab label={tr("VehicleCreate.identyfikatsiia")}>
        <TextInput
          source="plateNumber"
          label={tr("VehicleCreate.derzhnomer")}
          helperText={tr("VehicleCreate.zberihaietsia_bez_probiliv_u")}
          fullWidth
        />
        <TextInput source="vin" label={tr("VehicleCreate.vin_zavodskyi_nomer")} fullWidth />
        <NumberInput
          source="yearMade"
          label={tr("VehicleCreate.rik_vypusku")}
          min={1950}
          max={2100}
          fullWidth
        />
      </FormTab>

      <FormTab label={tr("VehicleCreate.vartist")}>
        <NumberInput
          source="price"
          label={tr("VehicleCreate.vartist_2")}
          min={0}
          step={1000}
          helperText={tr("VehicleCreate.vykorystovuietsia_u_zvedenni_po")}
          fullWidth
        />
      </FormTab>
    </TabbedForm>
  </Create>
);
