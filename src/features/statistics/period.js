import { localDay } from "../../utils/datetime";

// Останні 30 днів: початкове значення вибору періоду.
export const defaultPeriod = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { from: localDay(from), to: localDay(to) };
};
