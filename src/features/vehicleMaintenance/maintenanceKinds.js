// Види робіт (enum сервера VehicleMaintenanceKind).
export const MAINTENANCE_KIND_LABELS = {
  Scheduled: "планове ТО",
  Repair: "ремонт",
  Replacement: "заміна вузла",
  Inspection: "огляд",
};

export const MAINTENANCE_KIND_CHOICES = Object.entries(MAINTENANCE_KIND_LABELS).map(([id, name]) => ({
  id,
  name,
}));
