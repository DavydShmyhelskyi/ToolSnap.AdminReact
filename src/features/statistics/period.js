const toInput = (date) => date.toISOString().slice(0, 10);

// Останні 30 днів: початкове значення вибору періоду.
export const defaultPeriod = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { from: toInput(from), to: toInput(to) };
};
