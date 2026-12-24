// Наліпки з QR для інструментів. У коді лише номер запису: сканує його застосунок
// (ToolSnap.Flutter/lib/utils/tool_qr.dart), а все інше він знає сам. Чужа компанія за таким
// кодом нічого не побачить. Великі літери й двокрапки дають дрібніший QR.
export const toolQr = (id) => `TOOLSNAP:TOOL:${id.toUpperCase()}`;

// Аркуш самоклейки A4: 3 × 8 наліпок по 70 × 37 мм — найпоширеніший формат.
export const PER_SHEET = 24;
const COLUMNS = 3;
const MM = 72 / 25.4;
const WIDTH = 70 * MM;
const HEIGHT = 37 * MM;
const PADDING = 4 * MM;
const QR = 28 * MM;

const label = ({ id, title, serial, note }) => ({
  columns: [
    { qr: toolQr(id), fit: QR, eccLevel: "M", width: QR },
    {
      width: "*",
      stack: [
        { text: title, bold: true, fontSize: 10, maxHeight: 38 },
        ...(note ? [{ text: note, fontSize: 8, margin: [0, 2, 0, 0], maxHeight: 22 }] : []),
        ...(serial ? [{ text: serial, fontSize: 9, margin: [0, 4, 0, 0] }] : []),
      ],
    },
  ],
  columnGap: 6,
  margin: [PADDING, PADDING, PADDING / 2, 0],
});

/** skip — скільки наліпок аркуша вже використано: друк продовжиться з вільного місця. */
export const labelsDocument = (labels, skip = 0) => {
  const cells = [...Array.from({ length: skip % PER_SHEET }, () => ({ text: "" })), ...labels.map(label)];
  while (cells.length % COLUMNS) cells.push({ text: "" });
  const body = [];
  for (let i = 0; i < cells.length; i += COLUMNS) body.push(cells.slice(i, i + COLUMNS));

  return {
    pageSize: "A4",
    pageMargins: [0, 0, 0, 0],
    content: [
      {
        table: { widths: Array(COLUMNS).fill(WIDTH - 0.1), heights: HEIGHT, body, dontBreakRows: true },
        layout: {
          hLineWidth: () => 0,
          vLineWidth: () => 0,
          paddingLeft: () => 0,
          paddingRight: () => 0,
          paddingTop: () => 0,
          paddingBottom: () => 0,
        },
      },
    ],
  };
};
