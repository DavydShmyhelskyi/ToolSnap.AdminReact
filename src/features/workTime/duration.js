import { tr } from "../../i18n";
// «8 год 30 хв» — так табель читається легше, ніж десяткові години.
export const duration = (minutes) => {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return tr("duration.khv", { m });
  return m ? tr("duration.hod_khv", { h, m }) : tr("duration.hod", { h });
};
