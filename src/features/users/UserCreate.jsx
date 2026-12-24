import { useState } from "react";
import { Create, SimpleForm, TextInput, BooleanInput, required, useRedirect } from "react-admin";
import { RoleSelect } from "./RoleSelect";
import { TemporaryPasswordDialog } from "./TemporaryPasswordDialog";
import { emailRules, phoneRules, requiredUsernameRules } from "./userFields";
import { tr } from "../../i18n";

export const UserCreate = () => {
  const redirect = useRedirect();
  const [created, setCreated] = useState(null);

  return (
    <>
      <Create title={tr("UserCreate.novyi_pratsivnyk")} mutationOptions={{ onSuccess: setCreated }}>
        <SimpleForm>
          <TextInput source="fullName" label={tr("UserCreate.pib")} validate={[required()]} fullWidth />
          <TextInput
            source="username"
            label={tr("UserCreate.im_ia_korystuvacha_lohin")}
            validate={requiredUsernameRules}
            autoComplete="off"
            fullWidth
          />
          <TextInput
            source="phone"
            label={tr("UserCreate.telefon_neobov_iazkovo")}
            validate={phoneRules}
            fullWidth
          />
          <TextInput
            source="email"
            label={tr("UserCreate.poshta_neobov_iazkovo")}
            validate={emailRules}
            fullWidth
          />

          <RoleSelect />

          <BooleanInput source="isActive" label={tr("UserCreate.aktyvnyi")} defaultValue={true} />
        </SimpleForm>
      </Create>

      <TemporaryPasswordDialog
        login={created?.username}
        password={created?.temporaryPassword}
        onClose={() => {
          setCreated(null);
          redirect("list", "users");
        }}
      />
    </>
  );
};
