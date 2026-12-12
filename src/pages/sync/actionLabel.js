import { currentLanguage, tr } from "../../i18n";

// Підпис дії сервер зберігає українською; іншою мовою беремо назву за типом і номер після двокрапки.
export const actionLabel = ({ type, summary }) => {
  if (currentLanguage() === "uk") return summary ?? type;
  const [, subject] = summary?.split(": ") ?? [];
  return subject ? `${tr(`syncType.${type}`)}: ${subject}` : tr(`syncType.${type}`);
};
