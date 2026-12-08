import { useState } from "react";
import {
  Create,
  SimpleForm,
  TextInput,
  BooleanInput,
  required,
  useRedirect,
} from "react-admin";
import { RoleSelect } from "./RoleSelect";
import { TemporaryPasswordDialog } from "./TemporaryPasswordDialog";
import { emailRules, phoneRules, requiredUsernameRules } from "./userFields";

export const UserCreate = () => {
  const redirect = useRedirect();
  const [created, setCreated] = useState(null);

  return (
    <>
      <Create title="Новий працівник" mutationOptions={{ onSuccess: setCreated }}>
        <SimpleForm>
          <TextInput source="fullName" label="ПІБ" validate={[required()]} fullWidth />
          <TextInput
            source="username"
            label="Ім'я користувача (логін)"
            validate={requiredUsernameRules}
            autoComplete="off"
            fullWidth
          />
          <TextInput source="phone" label="Телефон (необов'язково)" validate={phoneRules} fullWidth />
          <TextInput source="email" label="Пошта (необов'язково)" validate={emailRules} fullWidth />

          <RoleSelect />

          <BooleanInput source="isActive" label="Активний" defaultValue={true} />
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
