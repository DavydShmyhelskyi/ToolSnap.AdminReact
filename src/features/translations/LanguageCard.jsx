import { Stack, TextField } from "@mui/material";
import { currentLanguage, tr } from "../../i18n";
import { languageOptions, useLanguageSettings } from "./languageSettings";

// Мова інтерфейсу; власник компанії задає ще й мову компанії за замовчуванням.
export const LanguageCard = () => {
  const { company, change, changeCompany, isOwner } = useLanguageSettings();
  const options = languageOptions();

  return (
    <Stack direction="row" flexWrap="wrap" useFlexGap spacing={2}>
      <TextField
        select
        size="small"
        sx={{ minWidth: 220 }}
        label={tr("profile.language")}
        value={currentLanguage()}
        onChange={(e) => change(e.target.value)}
      >
        {options}
      </TextField>
      {isOwner && (
        <TextField
          select
          size="small"
          sx={{ minWidth: 220 }}
          label={tr("profile.company_language")}
          value={company}
          onChange={(e) => changeCompany(e.target.value)}
        >
          {options}
        </TextField>
      )}
    </Stack>
  );
};
