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
import { useQueryClient } from "@tanstack/react-query";
import { forgetPhotos } from "../../components/fileQueries";
import { Box } from "@mui/material";
import { FileInput } from "../../components/FileInput";
import { tr } from "../../i18n";
import { SessionSummary } from "../photoSessions/SessionFields";

export const PhotoForDetectionCreate = () => {
  const [file, setFile] = useState(null);
  const client = useQueryClient();
  const notify = useNotify();
  const redirect = useRedirect();

  // POST /photos-for-detection — теж multipart: PhotoSessionId + File.
  // Назву файлу й тип сервер бере з самого файлу, окремих полів не треба.
  const transform = (data) => {
    if (!file) {
      notify(tr("PhotoForDetectionCreate.oberit_fail_foto"), { type: "warning" });
      throw new Error(tr("PhotoForDetectionCreate.potriben_fail"));
    }

    const formData = new FormData();
    formData.append("PhotoSessionId", data.photoSessionId);
    formData.append("File", file);

    return formData;
  };

  const onSuccess = () => {
    forgetPhotos(client);
    notify(tr("PhotoForDetectionCreate.foto_dodano_do_sesii"), { type: "success" });
    redirect("list", "photos-for-detection");
  };

  return (
    <Create
      transform={transform}
      mutationOptions={{ onSuccess }}
      title={tr("PhotoForDetectionCreate.foto_dlia_rozpiznavannia")}
    >
      <SimpleForm>
        <ReferenceInput
          source="photoSessionId"
          reference="photo-sessions"
          perPage={200}
          sort={{ field: "createdAt", order: "DESC" }}
        >
          <SelectInput
            optionText={<SessionSummary />}
            label={tr("PhotoForDetectionCreate.sesiia_ziomky")}
            validate={[required()]}
            fullWidth
          />
        </ReferenceInput>

        <Box sx={{ width: "100%", mt: 2 }}>
          <FileInput
            value={file}
            onChange={setFile}
            accept="image/*"
            label={tr("PhotoForDetectionCreate.fail_foto")}
          />
        </Box>
      </SimpleForm>
    </Create>
  );
};
