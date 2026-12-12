import { tr } from "../../i18n";
// Статуси фотозвіту: як їх показувати.
export const REPORT_STATUS = {
  submitted: { label: tr("reportStatus.novyi"), color: "info" },
  accepted: { label: tr("reportStatus.pryiniato"), color: "success" },
  needs_info: { label: tr("reportStatus.potribni_utochnennia"), color: "warning" },
};
