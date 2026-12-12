import { tr } from "../../i18n";
// Види робіт (enum сервера VehicleMaintenanceKind).
export const MAINTENANCE_KIND_LABELS = {
  Scheduled: tr("maintenanceKinds.planove_to"),
  Repair: tr("maintenanceKinds.remont"),
  Replacement: tr("maintenanceKinds.zamina_vuzla"),
  Inspection: tr("maintenanceKinds.ohliad"),
};

export const MAINTENANCE_KIND_CHOICES = Object.entries(MAINTENANCE_KIND_LABELS).map(([id, name]) => ({
  id,
  name,
}));
