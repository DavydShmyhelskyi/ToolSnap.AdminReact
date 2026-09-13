import {
  Create,
  SimpleForm,
  TextInput,
  NumberInput,
  BooleanInput,
  ReferenceInput,
  SelectInput,
  required,
} from "react-admin";
import { useFormContext } from "react-hook-form";
import { MapPicker } from "./MapPicker";

const MapPickerWrapper = () => {
  const { watch, setValue } = useFormContext();
  const latitude = watch("latitude");
  const longitude = watch("longitude");

  const handleCoordinateSelect = (coords) => {
    setValue("latitude", coords.latitude);
    setValue("longitude", coords.longitude);
  };

  const handleAddressUpdate = (address) => {
    setValue("address", address);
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
  <Create title="Нова локація">
    <SimpleForm>
      <TextInput source="name" label="Назва" validate={[required()]} fullWidth />
      
      <ReferenceInput source="locationTypeId" reference="location-types">
        <SelectInput optionText="title" label="Тип локації" validate={[required()]} fullWidth />
      </ReferenceInput>
      
      <TextInput source="address" label="Адреса" fullWidth />
      
      <MapPickerWrapper />
      
      <NumberInput source="latitude" label="Широта" validate={[required()]} style={{ display: "none" }} />
      <NumberInput source="longitude" label="Довгота" validate={[required()]} style={{ display: "none" }} />
      
      <BooleanInput source="isActive" label="Активна" />
    </SimpleForm>
  </Create>
);
