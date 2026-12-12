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

export const PhotoForDetectionCreate = () => {
  const [file, setFile] = useState(null);
  const notify = useNotify();
  const redirect = useRedirect();

  // POST /photos-for-detection — теж multipart: PhotoSessionId + File.
  // Назву файлу й тип сервер бере з самого файлу, окремих полів не треба.
  const transform = (data) => {
    if (!file) {
      notify("Оберіть файл фото", { type: "warning" });
      throw new Error("Потрібен файл");
    }

    const formData = new FormData();
    formData.append("PhotoSessionId", data.photoSessionId);
    formData.append("File", file);

    return formData;
  };

  const onSuccess = () => {
    notify("Фото додано до сесії", { type: "success" });
    redirect("list", "photos-for-detection");
  };

  return (
    <Create transform={transform} mutationOptions={{ onSuccess }} title="Фото для розпізнавання">
      <SimpleForm>
        <ReferenceInput source="photoSessionId" reference="photo-sessions">
          <SelectInput optionText="id" label="Сесія зйомки" validate={[required()]} fullWidth />
        </ReferenceInput>

        <Box sx={{ width: "100%", mt: 2 }}>
          <FileInput value={file} onChange={setFile} accept="image/*" label="Файл фото *" />
        </Box>
      </SimpleForm>
    </Create>
  );
};
