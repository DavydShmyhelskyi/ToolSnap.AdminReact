import { Edit, SimpleForm, TextInput, DateTimeInput, required } from "react-admin";
import { RoleSelect } from "./RoleSelect";
import { Alert } from "@mui/material";
import { FormToolbar } from "../../components/FormToolbar";
import { useCanManageUser } from "./assignableRoles";
import { UserSecurity } from "./UserSecurity";
import { emailRules, phoneRules, usernameRules } from "./userFields";
import { tr } from "../../i18n";

// Порожнє поле означає «прибрати»: null сервер зрозумів би як «не змінювати».
const withClearedLogins = (data) => ({
  ...data,
  email: data.email ?? "",
  phone: data.phone ?? "",
  username: data.username ?? "",
});

// Картку власника компанії чи іншого адміністратора адміністратор лише переглядає: сервер відмовив би у змінах.
const Security = () =>
  useCanManageUser() ? <UserSecurity /> : <Alert severity="info">{tr("UserEdit.lyshe_zamovnyk")}</Alert>;
const UserToolbar = () => (useCanManageUser() ? <FormToolbar /> : null);

export const UserEdit = () => (
  <Edit title={tr("UserEdit.pratsivnyk")} mutationMode="pessimistic" transform={withClearedLogins}>
    <SimpleForm toolbar={<UserToolbar />}>
      <TextInput source="fullName" label={tr("UserEdit.pib")} validate={[required()]} fullWidth />
      <TextInput
        source="username"
        label={tr("UserEdit.im_ia_korystuvacha_lohin")}
        validate={usernameRules}
        fullWidth
      />
      <TextInput source="phone" label={tr("UserEdit.telefon")} validate={phoneRules} fullWidth />
      <TextInput source="email" label={tr("UserEdit.poshta")} validate={emailRules} fullWidth />

      <RoleSelect />

      <DateTimeInput source="createdAt" label={tr("UserEdit.stvoreno")} disabled fullWidth />

      <Security />
    </SimpleForm>
  </Edit>
);
