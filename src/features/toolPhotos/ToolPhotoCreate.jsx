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
import { ToolSelect } from "../../components/SearchSelect";
import { useQueryClient } from "@tanstack/react-query";
import { forgetPhotos } from "../../components/fileQueries";
import { Box } from "@mui/material";
import { FileInput } from "../../components/FileInput";
import { tr } from "../../i18n";

export const ToolPhotoCreate = () => {
  const [file, setFile] = useState(null);
  const client = useQueryClient();
  const notify = useNotify();
  const redirect = useRedirect();

  // Сервер приймає multipart/form-data: ToolId, PhotoTypeId, File.
  // Імена полів форми — camelCase, як їх віддає API.
  const transform = (data) => {
    if (!file) {
      notify(tr("ToolPhotoCreate.oberit_fail_foto"), { type: "warning" });
      throw new Error(tr("ToolPhotoCreate.potriben_fail"));
    }

    const formData = new FormData();
    formData.append("ToolId", data.toolId);
    formData.append("PhotoTypeId", data.photoTypeId);
    formData.append("File", file);

    return formData;
  };

  const onSuccess = () => {
    forgetPhotos(client);
    notify(tr("ToolPhotoCreate.foto_instrumenta_dodano"), { type: "success" });
    redirect("list", "tool-photos");
  };

  return (
    <Create
      transform={transform}
      mutationOptions={{ onSuccess }}
      title={tr("ToolPhotoCreate.nove_foto_instrumenta")}
    >
      <SimpleForm>
        <ToolSelect
          source="toolId"
          label={tr("ToolPhotoCreate.instrument")}
          validate={[required()]}
          fullWidth
        />

        <ReferenceInput source="photoTypeId" reference="photo-types">
          <SelectInput
            optionText="title"
            label={tr("ToolPhotoCreate.typ_foto")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <Box sx={{ width: "100%", mt: 2 }}>
          <FileInput
            value={file}
            onChange={setFile}
            accept="image/*"
            label={tr("ToolPhotoCreate.fail_foto")}
          />
        </Box>
      </SimpleForm>
    </Create>
  );
};
