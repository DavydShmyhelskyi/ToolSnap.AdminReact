// Файли, які віддає лише сервер із токеном. Той самий файл потрібен кільком місцям сторінки (мініатюра,
// збільшене фото, сусідній рядок), тож запит один, а в пам'яті він лишається недовго.
const KEEP = { staleTime: 5 * 60_000, gcTime: 60_000, retry: false };

/** Фото сесії чи інструмента списком (base64). */
export const filesQuery = (dataProvider, path) => ({
  queryKey: ["files", path],
  queryFn: () => dataProvider.getResource(path),
  ...KEEP,
});

/** Один файл як Blob. */
export const blobQuery = (dataProvider, path) => ({
  queryKey: ["file", path],
  queryFn: () => dataProvider.getBlob(path),
  ...KEEP,
});

// Сервер називає поле по-різному: content (byte[]) або contentBase64.
export const base64Of = (file) => file?.content ?? file?.contentBase64;

/** Після завантаження нового фото: показані раніше списки й мініатюри вже неповні. */
export const forgetPhotos = (client) =>
  ["files", "file", "cover"].forEach((key) => client.removeQueries({ queryKey: [key] }));
