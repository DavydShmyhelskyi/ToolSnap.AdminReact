export const MAX_DAILY_LIMIT = 100000;

// Ціле від 0 до MAX_DAILY_LIMIT або null, якщо введено щось інше.
export const parseLimit = (text) => {
  const trimmed = String(text ?? "").trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value <= MAX_DAILY_LIMIT ? value : null;
};
