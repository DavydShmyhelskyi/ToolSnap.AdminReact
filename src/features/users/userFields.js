import { email, regex, required } from "react-admin";
import { tr } from "../../i18n";

// Ті самі правила перевіряє сервер.
export const usernameRules = [
  regex(
    /^\s*[A-Za-z][A-Za-z0-9._-]{2,31}\s*$/,
    tr("userFields.3_32_latynski_litery")
  ),
];
export const requiredUsernameRules = [required(), ...usernameRules];

export const phoneRules = [
  regex(/^\s*\+?[0-9\s\-().]{9,20}\s*$/, tr("userFields.napryklad_380671234567_abo_0671234567")),
];

export const emailRules = [email()];
