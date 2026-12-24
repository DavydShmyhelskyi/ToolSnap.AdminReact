import { loadPdfMake } from "../../utils/exportUtils";
import { formatMoment } from "../../utils/datetime";
import { REPORT_STATUS } from "./reportStatus";
import { dateLocale, tr } from "../../i18n";

// pdfmake розуміє лише JPEG і PNG, тож будь-яке фото (зокрема WebP) перемальовуємо
// в JPEG і зменшуємо: PDF для замовника не має важити десятки мегабайт.
const toJpeg = async (blob, maxSide = 900) => {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.8);
};

/**
 * PDF звітів для замовника об'єкта: дата, автор, опис, статус і фото.
 * Фото тягнемо з сервера з токеном (getBlob).
 */
export const downloadReportsPdf = async ({ reports, getBlob, title, filename = "fotozvity.pdf" }) => {
  const content = [
    { text: title, style: "title" },
    {
      text: tr("reportPdf.sformovano_zvitiv", {
        v1: new Date().toLocaleString(dateLocale()),
        length: reports.length,
      }),
      style: "subtitle",
    },
  ];

  for (const report of reports) {
    const photos = [];
    for (const photo of report.photos) {
      try {
        const blob = await getBlob(`work-reports/${report.id}/photos/${photo.id}`);
        photos.push({ image: await toJpeg(blob), fit: [250, 190], margin: [0, 0, 8, 8] });
      } catch {
        photos.push({ text: tr("reportPdf.foto_ne_zavantazhylos"), style: "muted" });
      }
    }

    content.push(
      {
        text: `${formatMoment(report.occurredAt)} · ${report.locationName ?? "—"}`,
        style: "heading",
        margin: [0, 14, 0, 2],
      },
      {
        text: `${report.userName ?? "—"} · ${REPORT_STATUS[report.status]?.label ?? report.status}`,
        style: "muted",
      },
      { text: report.note, margin: [0, 6, 0, 6] },
    );
    // Фото по два в рядок.
    for (let i = 0; i < photos.length; i += 2) {
      content.push({ columns: photos.slice(i, i + 2), columnGap: 8 });
    }
    if (report.comments.length > 0) {
      content.push({
        ul: report.comments.map((c) => `${c.authorName ?? "—"}: ${c.text}`),
        style: "muted",
        margin: [0, 4, 0, 0],
      });
    }
    content.push({
      canvas: [{ type: "line", x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 0.5, lineColor: "#bbb" }],
    });
  }

  const pdfMake = await loadPdfMake();
  await pdfMake
    .createPdf({
      pageSize: "A4",
      pageMargins: [40, 40, 40, 40],
      content,
      styles: {
        title: { fontSize: 18, bold: true, margin: [0, 0, 0, 4] },
        subtitle: { fontSize: 10, color: "#555", margin: [0, 0, 0, 8] },
        heading: { fontSize: 12, bold: true },
        muted: { fontSize: 9, color: "#555" },
      },
      defaultStyle: { fontSize: 10 },
    })
    .download(filename);
};
