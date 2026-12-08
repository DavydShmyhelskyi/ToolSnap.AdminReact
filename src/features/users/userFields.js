import { email, regex, required } from "react-admin";

// Ті самі правила перевіряє сервер.
export const usernameRules = [
  regex(
    /^\s*[A-Za-z][A-Za-z0-9._-]{2,31}\s*$/,
    "3–32 латинські літери, цифри, крапка, дефіс чи підкреслення; перша — літера"
  ),
];
export const requiredUsernameRules = [required(), ...usernameRules];

export const phoneRules = [
  regex(/^\s*\+?[0-9\s\-().]{9,20}\s*$/, "Наприклад +380671234567 або 0671234567"),
];

export const emailRules = [email()];
