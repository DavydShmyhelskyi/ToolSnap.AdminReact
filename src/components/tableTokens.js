/**
 * Спільні токени списків: семантика статусів і поведінка ширини колонок.
 * Окремий модуль без компонентів — щоб і бейджі, і колонки брали їх з
 * одного місця, а fast refresh не спотикався об не-компонентні експорти.
 */

/**
 * Текст статусу -> семантичний варіант бейджа. Спільна для інструмента й
 * техніки: обидва довідники редагуються вручну й містять довільні назви.
 *
 * Варіантів навмисно лише п'ять:
 *   success — працює, доступний, вільний
 *   warning — обслуговування, ремонт, потребує уваги
 *   error   — прострочення, втрата, поломка
 *   info    — закріплено, видано (нейтральна інформація)
 *   neutral — простій, списано, невідомо
 */
export const statusTone = (title = "") => {
  const value = title.toLowerCase().trim();

  if (/(прострочен|overdue)/.test(value)) return "error";
  if (/(втрач|загубл|поломк|lost|broken|пошкодж)/.test(value)) return "error";
  if (/(обслугов|ремонт|сервіс|maintenance|repair)/.test(value)) return "warning";
  // «на ТО» — окремо: дві літери інакше збігаються з будь-яким словом.
  if (/(^|\s)то($|\s)/.test(value)) return "warning";
  if (/(доступ|наявн|вільн|робот|експлуат|готов|available|free)/.test(value)) return "success";
  if (/(використ|видан|закріпл|in use|issued)/.test(value)) return "info";
  // Простій і списання — навмисно сірі, а не яскраві.
  return "neutral";
};

/**
 * Набори пропів для колонок. Самі стилі — у темі (theme.js → RaDatagrid):
 *   fit    — колонка за вмістом, не росте: №, серійний номер, статуси, дії
 *   num    — число: за вмістом, вирівняне праворуч разом із заголовком
 *   grow   — гнучкий текст, ділить залишок ширини
 *   growLg — те саме, але з більшою вагою
 */
export const COL = {
  fit: { cellClassName: "col-fit", headerClassName: "col-fit" },
  num: { cellClassName: "col-num", headerClassName: "col-num", textAlign: "right" },
  grow: { cellClassName: "col-grow", headerClassName: "col-grow" },
  growLg: { cellClassName: "col-grow-lg", headerClassName: "col-grow-lg" },
};
