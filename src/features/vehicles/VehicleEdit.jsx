import {
  Edit,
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
        label={tr("VehicleEdit.model")}
        helperText={tr("VehicleEdit.porozhno_zapyshetsia_uzahalnena_model")}
        fullWidth
      />
    </ReferenceInput>
  );
};

export const VehicleEdit = () => (
  <Edit title={tr("VehicleEdit.tekhnika")} mutationMode="pessimistic">
    <TabbedForm toolbar={<FormToolbar />}>
      <FormTab label={tr("VehicleEdit.osnovne")}>
        <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
          <SearchSelect
            optionText="title"
            label={tr("VehicleEdit.katehoriia")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
          <SearchSelect optionText="title" label={tr("VehicleEdit.brend")} fullWidth />
        </ReferenceInput>

        <VehicleModelInput />

        <ReferenceInput source="vehicleStatusId" reference="vehicle-statuses">
          <SelectInput
            optionText="title"
            label={tr("VehicleEdit.status")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>
      </FormTab>

      <FormTab label={tr("VehicleEdit.identyfikatsiia")}>
        <TextInput
          source="plateNumber"
          label={tr("VehicleEdit.derzhnomer")}
          helperText={tr("VehicleEdit.zberihaietsia_bez_probiliv_u")}
          fullWidth
        />
        <TextInput source="vin" label={tr("VehicleEdit.vin_zavodskyi_nomer")} fullWidth />
        <NumberInput
          source="yearMade"
          label={tr("VehicleEdit.rik_vypusku")}
          min={1950}
          max={2100}
          fullWidth
        />
      </FormTab>

      <FormTab label={tr("VehicleEdit.vartist")}>
        <NumberInput
          source="price"
          label={tr("VehicleEdit.vartist_2")}
          min={0}
          step={1000}
          helperText={tr("VehicleEdit.vykorystovuietsia_u_zvedenni_po")}
          fullWidth
        />
        <DateTimeInput source="createdAt" label={tr("VehicleEdit.dodano")} disabled fullWidth />
      </FormTab>
    </TabbedForm>
  </Edit>
);
