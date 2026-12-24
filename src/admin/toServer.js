// Те, що форми віддають інакше, ніж приймає сервер, виправляємо в одному місці перед надсиланням.

// Назви видів і одиниць сервер віддає словами, а приймає номерами (порядок — як в enum сервера).
const ENUMS = {
  "vehicle-maintenance": { kind: ["Scheduled", "Repair", "Replacement", "Inspection"] },
  "vehicle-categories": { usageUnit: ["None", "Kilometers", "EngineHours"] },
};

// Порожнє поле суми — це нуль: null сервер відхиляє (або мовчки лишає стару ціну).
const MONEY = { tools: ["price"], vehicles: ["price"], "vehicle-maintenance": ["cost"] };

// Значення <input type="datetime-local">: час цього комп'ютера без поясу. Сервер прочитав би його у
// своєму поясі (на хостингу — UTC), тому надсилаємо точний момент.
const LOCAL_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

export const toServer = (resource, data) => {
  const body = Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      typeof value === "string" && LOCAL_TIME.test(value) ? new Date(value).toISOString() : value,
    ]),
  );
  for (const [field, names] of Object.entries(ENUMS[resource] ?? {}))
    if (names.includes(body[field])) body[field] = names.indexOf(body[field]);
  for (const field of MONEY[resource] ?? []) body[field] ??= 0;
  return body;
};
