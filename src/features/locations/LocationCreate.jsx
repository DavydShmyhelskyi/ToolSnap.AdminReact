import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  BooleanInput,
  ReferenceInput,
  required,
} from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { Box } from "@mui/material";
import { useFormContext } from "react-hook-form";
import { MapPicker } from "./MapPicker";
import { tr } from "../../i18n";

const MapPickerWrapper = () => {
  const { watch, setValue } = useFormContext();
  const latitude = watch("latitude");
  const longitude = watch("longitude");

  const handleCoordinateSelect = (coords) => {
    setValue("latitude", coords.latitude, { shouldDirty: true });
    setValue("longitude", coords.longitude, { shouldDirty: true });
  };

  const handleAddressUpdate = (address) => {
    setValue("address", address, { shouldDirty: true });
  };

  return (
    <MapPicker
      latitude={latitude}
      longitude={longitude}
      onCoordinateSelect={handleCoordinateSelect}
      onAddressUpdate={handleAddressUpdate}
    />
  );
};

export const LocationCreate = () => (
  <Create title={tr("LocationCreate.nova_lokatsiia")}>
    <SimpleForm sx={{ width: "100%" }}>
      {/* Поля в один рядок — карта займає всю ширину під ними. */}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          width: "100%",
          // Вирівнюємо поля по верхньому краю: SelectInput усередині
          // ReferenceInput має margin="dense" (зайві 8px згори), а TextInput
          // — ні, через що «Тип локації» стояв нижче за сусідів.
          alignItems: "start",
          "& .MuiFormControl-root": { marginTop: 0 },
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 2fr" },
        }}
      >
        <TextInput source="name" label={tr("LocationCreate.nazva")} validate={[required()]} fullWidth />

        <ReferenceInput source="locationTypeId" reference="location-types">
          <SearchSelect
            optionText="title"
            label={tr("LocationCreate.typ_lokatsii")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <TextInput source="address" label={tr("LocationCreate.adresa")} fullWidth />
      </Box>

      <MapPickerWrapper />

      {/* Координати заповнює карта — у формі вони приховані. */}
      <NumberInput
        source="latitude"
        label={tr("LocationCreate.shyrota")}
        validate={[required()]}
        style={{ display: "none" }}
      />
      <NumberInput
        source="longitude"
        label={tr("LocationCreate.dovhota")}
        validate={[required()]}
        style={{ display: "none" }}
      />

      <BooleanInput source="isActive" label={tr("LocationCreate.aktyvna")} defaultValue={true} />
    </SimpleForm>
  </Create>
);
