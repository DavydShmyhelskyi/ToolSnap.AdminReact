// Тексти позначок «потребує уваги» (коди сервера).
export const ATTENTION_CODES = {
  from_panel: "Оформлено з панелі",
  low_quality: "Низька якість фото",
  far_from_location: "Далеко від локації",
  no_location: "Без геопозиції",
  mock_location: "Підроблена геопозиція",
  time_gap: "Розбіжність у часі",
  manual: "Ручний вибір",
  wrong_tool: "Не той інструмент",
  wrong_model: "Інша модель",
  unsure_model: "Модель під сумнівом",
  not_verified: "Не перевірено",
  verify_pending: "Звіряється з фото",
};

export const ATTENTION_SEVERITIES = {
  red: "Червона позначка",
  orange: "Оранжева позначка",
  yellow: "Жовта позначка",
  gray: "Інформаційна позначка",
};

const ACTIONS = { take: "Взяття", return: "Повернення", accept: "Прийняття передачі" };

export const attentionText = (flag) => {
  const action = ACTIONS[flag.action] ?? flag.action;
  if (!flag.details) return action;
  if (flag.code === "far_from_location") return `${action}: ${flag.details} м від локації`;
  return `${action}: розпізнано «${flag.details}»`;
};

// Ресурс панелі → тип запису, до якого прив'язано позначки.
export const ATTENTION_SUBJECTS = {
  "tool-assignments": "tool_assignment",
  "tool-transfers": "tool_transfer",
  "vehicle-assignments": "vehicle_assignment",
  "vehicle-transfers": "vehicle_transfer",
};

export const needsAttention = (flags, subjectType) =>
  new Set(
    flags
      .filter((f) => f.subjectType === subjectType && !f.reviewedAt && f.code !== "verify_pending")
      .map((f) => f.subjectId)
  );
