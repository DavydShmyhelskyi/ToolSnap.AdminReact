import { tr } from "../../i18n";

/** Усі знімки репорту за часом: видачі, повернення й сам репорт. */
export const photoMoments = ({ report, chain }) => {
  const rows = [];
  for (const link of chain) {
    const who = link.userName ?? "—";
    if (link.takePhotoSessionId) {
      rows.push({ id: link.takePhotoSessionId, at: link.takenAt, label: `${tr("damage.at_take")} · ${who}` });
    }
    if (link.returnPhotoSessionId) {
      rows.push({
        id: link.returnPhotoSessionId,
        at: link.returnedAt,
        label: `${tr("damage.at_return")} · ${who}`,
      });
    }
  }
  // Фото репорту часто те саме, що й при поверненні: двічі його не показуємо.
  if (report.photoSessionId && !rows.some((r) => r.id === report.photoSessionId)) {
    rows.push({ id: report.photoSessionId, at: report.occurredAt, label: tr("damage.report_photos") });
  }
  return rows.sort((a, b) => new Date(a.at) - new Date(b.at));
};

/** «До» — коли інструмент узяли в цій видачі, «після» — фото репорту або повернення. */
export const defaultPair = ({ report, chain }) => {
  const link = chain.find((c) => c.assignmentId === report.assignmentId);
  const before = link?.takePhotoSessionId ?? null;
  const after = report.photoSessionId ?? link?.returnPhotoSessionId ?? null;
  return before && after && before !== after ? { before, after } : null;
};
