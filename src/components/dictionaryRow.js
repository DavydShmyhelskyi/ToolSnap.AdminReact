import { usePermissions } from "react-admin";
import { isAppDeveloper } from "../utils/roles";

// Системні записи довідників спільні для всіх компаній: змінює їх лише розробник застосунку,
// і то не тоді, коли він у гостях у компанії (там він має права її адміністратора).
export const useCanEditSystem = () => isAppDeveloper(usePermissions().permissions);

/** Дія кліку по рядку довідника: правка лише того, що можна змінити. */
export const useDictionaryRowClick = () => {
  const canEditSystem = useCanEditSystem();
  return (id, resource, record) => (record.isSystem && !canEditSystem ? false : "edit");
};
