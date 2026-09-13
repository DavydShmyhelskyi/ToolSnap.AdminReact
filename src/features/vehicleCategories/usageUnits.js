// Одиниці напрацювання техніки (enum сервера VehicleUsageUnit).
export const USAGE_UNIT_LABELS = {
  None: "не міряється",
  Kilometers: "кілометри",
  EngineHours: "мотогодини",
};

export const USAGE_UNIT_CHOICES = Object.entries(USAGE_UNIT_LABELS).map(([id, name]) => ({ id, name }));
