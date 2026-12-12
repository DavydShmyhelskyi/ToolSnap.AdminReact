import { useEffect, useState } from "react";
import { useDataProvider, useNotify, usePermissions } from "react-admin";
import { Card, CardContent, MenuItem, Stack, TextField } from "@mui/material";
import { currentLanguage, LANGUAGES, setLanguage, tr } from "../../i18n";
import { loadPreferences, savePreferences } from "../../i18n/preferences";
import { ROLE_OWNER } from "../../utils/roles";

// Мова інтерфейсу в профілі; замовник задає ще й мову компанії за замовчуванням.
export const LanguageCard = () => {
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

  const options = LANGUAGES.map((l) => (
    <MenuItem key={l.code} value={l.code}>{l.name}</MenuItem>
  ));

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField select size="small" sx={{ minWidth: 220 }} label={tr("profile.language")}
            value={currentLanguage()} onChange={(e) => change(e.target.value)}>
            {options}
          </TextField>
          {permissions === ROLE_OWNER && (
            <TextField select size="small" sx={{ minWidth: 220 }} label={tr("profile.company_language")}
              value={company} onChange={(e) => changeCompany(e.target.value)}>
              {options}
            </TextField>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
