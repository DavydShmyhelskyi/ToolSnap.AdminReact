import { tr } from "../../i18n";
// Одиниці напрацювання техніки (enum сервера VehicleUsageUnit).
export const USAGE_UNIT_LABELS = {
  None: tr("usageUnits.ne_miriaietsia"),
  Kilometers: tr("usageUnits.kilometry"),
  EngineHours: tr("usageUnits.motohodyny"),
};

export const USAGE_UNIT_CHOICES = Object.entries(USAGE_UNIT_LABELS).map(([id, name]) => ({ id, name }));
