import { Edit, SimpleForm, TextInput, ReferenceInput, required } from "react-admin";
import { SearchSelect } from "../../components/SearchSelect";
import { tr } from "../../i18n";

// Назва моделі унікальна в межах пари «бренд + категорія».
export const VehicleModelEdit = () => (
  <Edit title={tr("VehicleModelEdit.model_tekhniky")} mutationMode="pessimistic">
    <SimpleForm>
      <TextInput
        source="title"
        label={tr("VehicleModelEdit.nazva_modeli")}
        validate={[required()]}
        fullWidth
      />

      <ReferenceInput source="vehicleBrandId" reference="vehicle-brands">
        <SearchSelect
          optionText="title"
          label={tr("VehicleModelEdit.brend")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>

      <ReferenceInput source="vehicleCategoryId" reference="vehicle-categories">
        <SearchSelect
          optionText="title"
          label={tr("VehicleModelEdit.katehoriia")}
          validate={[required()]}
          fullWidth
        />
      </ReferenceInput>
    </SimpleForm>
  </Edit>
);
