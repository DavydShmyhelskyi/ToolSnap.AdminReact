import { useEffect, useState } from "react";
import { useDataProvider, useNotify, usePermissions } from "react-admin";
import { MenuItem } from "@mui/material";
import { LANGUAGES, setLanguage } from "../../i18n";
import { loadPreferences, savePreferences } from "../../i18n/preferences";
import { ROLE_OWNER } from "../../utils/roles";

// Вибір мови інтерфейсу; власник компанії задає ще й мову компанії за замовчуванням.
export const useLanguageSettings = () => {
  const { permissions } = usePermissions();
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [company, setCompany] = useState("uk");

  useEffect(() => {
    loadPreferences().then((p) => p?.companyLanguageCode && setCompany(p.companyLanguageCode));
  }, []);

  const change = async (language) => {
    await savePreferences({ languageCode: language });
    setLanguage(language);
  };

  const changeCompany = async (language) => {
    const result = await dataProvider.sendJson("PUT", "auth/company-language", { languageCode: language });
    if (result.ok) setCompany(language);
    else notify(result.message, { type: "error" });
  };

  return { company, change, changeCompany, isOwner: permissions === ROLE_OWNER };
};

export const languageOptions = () =>
  LANGUAGES.map((l) => (
    <MenuItem key={l.code} value={l.code}>
      {l.name}
    </MenuItem>
  ));
