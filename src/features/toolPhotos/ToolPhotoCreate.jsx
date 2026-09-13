import { useState } from "react";
import {
  Create,
  SimpleForm,
  ReferenceInput,
  SelectInput,
  useNotify,
  useRedirect,
  required,
} from "react-admin";
import { Box } from "@mui/material";
import { FileInput } from "../../components/FileInput";

export const ToolPhotoCreate = () => {
  const [file, setFile] = useState(null);
  const notify = useNotify();
  const redirect = useRedirect();

  // Сервер приймає multipart/form-data: ToolId, PhotoTypeId, File.
  // Імена полів форми — camelCase, як їх віддає API.
  const transform = (data) => {
    if (!file) {
      notify("Оберіть файл фото", { type: "warning" });
      throw new Error("Потрібен файл");
    }

    const formData = new FormData();
    formData.append("ToolId", data.toolId);
    formData.append("PhotoTypeId", data.photoTypeId);
    formData.append("File", file);

    return formData;
  };

  const onSuccess = () => {
    notify("Фото інструмента додано", { type: "success" });
    redirect("list", "tool-photos");
  };

  return (
    <Create transform={transform} mutationOptions={{ onSuccess }} title="Нове фото інструмента">
      <SimpleForm>
        <ReferenceInput source="toolId" reference="tools">
          <SelectInput optionText="serialNumber" label="Інструмент" validate={[required()]} fullWidth />
        </ReferenceInput>

        <ReferenceInput source="photoTypeId" reference="photo-types">
          <SelectInput optionText="title" label="Тип фото" validate={[required()]} fullWidth />
        </ReferenceInput>

        <Box sx={{ width: "100%", mt: 2 }}>
          <FileInput value={file} onChange={setFile} accept="image/*" label="Файл фото *" />
        </Box>
      </SimpleForm>
    </Create>
  );
};
