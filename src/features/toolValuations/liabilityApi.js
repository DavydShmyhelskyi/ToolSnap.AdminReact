// Спільне для екранів матеріальної відповідальності: ресурс, дії, файли.
import { useEffect, useState } from "react";
import { useDataProvider } from "react-admin";

export const VALUATIONS_RESOURCE = "tool-valuations/liabilities";

/** Файл, захищений Bearer-токеном: тягнемо байти й віддаємо blob-URL. */
export const useBlobUrl = (path) => {
  const dataProvider = useDataProvider();
  const [state, setState] = useState({ path: null, url: null, failed: false });

  useEffect(() => {
    if (!path) return undefined;
    let url = null;
    let cancelled = false;

    dataProvider
      .getBlob(path)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setState({ path, url, failed: false });
      })
      .catch(() => {
        if (!cancelled) setState({ path, url: null, failed: true });
      });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [dataProvider, path]);

  return state.path === path ? state : { url: null, failed: false };
};

// Кожна дія: що показати у формі та який запит виконати.
export const ACTIONS = {
  approve: {
    title: "Підтвердити пошкодження",
    hint: "Після підтвердження працівник побачить борг на цю суму.",
    success: "Пошкодження підтверджено, борг нараховано",
    withAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/damaged`, { compensationAmount: amount, note }),
  },
  "reject-damage": {
    title: "Відхилити пошкодження",
    hint: "Боргу не буде, запис закриється як повернення.",
    success: "Пошкодження відхилено",
    run: (dp, r, { note }) => dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/reject-damage`, { note }),
  },
  damaged: {
    title: "Позначити пошкодженим",
    success: "Інструмент позначено як пошкоджений",
    withAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/damaged`, { compensationAmount: amount, note }),
  },
  lost: {
    title: "Позначити втраченим",
    success: "Інструмент позначено як втрачений",
    withAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/lost`, { compensationAmount: amount, note }),
  },
  compensate: {
    title: "Відшкодовано працівником",
    success: "Зобов'язання закрите як відшкодоване",
    withAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/compensate`, { amount, note: note || null }),
  },
  "write-off": {
    title: "Списати збиток",
    success: "Збиток списано",
    run: (dp, r, { note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/write-off`, { note: note || null }),
  },
  "reject-claim": {
    title: "Відхилити квитанцію",
    hint: "Борг лишиться. Працівник побачить причину й зможе надіслати нову квитанцію.",
    success: "Квитанцію відхилено",
    run: (dp, r, { note }) => dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/claim/reject`, { note }),
  },
  edit: {
    title: "Редагувати запис",
    success: "Запис збережено",
    withAmount: true,
    keepNote: true,
    run: (dp, r, { amount, note }) =>
      dp.update(VALUATIONS_RESOURCE, {
        id: r.id,
        data: { compensationAmount: amount, note },
        previousData: r,
      }),
  },
  delete: {
    title: "Видалити запис?",
    hint: "Запис про борг і надіслані квитанції буде видалено безповоротно.",
    success: "Запис видалено",
    noNote: true,
    run: (dp, r) => dp.delete(VALUATIONS_RESOURCE, { id: r.id, previousData: r }),
  },
};
