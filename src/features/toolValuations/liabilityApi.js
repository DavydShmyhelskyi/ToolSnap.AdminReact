// Спільне для екранів матеріальної відповідальності: ресурс, дії, файли.
import { useEffect, useState } from "react";
import { useDataProvider } from "react-admin";
import { tr } from "../../i18n";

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
    title: tr("liabilityApi.pidtverdyty_poshkodzhennia"),
    hint: tr("liabilityApi.pislia_pidtverdzhennia_pratsivnyk_pobachyt"),
    success: tr("liabilityApi.poshkodzhennia_pidtverdzheno_borh_narakhovano"),
    withAmount: true,
    // Борг ще не визначений: сума порожня й обов'язкова, ціна лише підказка.
    emptyAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/damaged`, { compensationAmount: amount, note }),
  },
  "reject-damage": {
    title: tr("liabilityApi.vidkhylyty_poshkodzhennia"),
    hint: tr("liabilityApi.borhu_ne_bude_zapys"),
    success: tr("liabilityApi.poshkodzhennia_vidkhyleno"),
    run: (dp, r, { note }) => dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/reject-damage`, { note }),
  },
  damaged: {
    title: tr("liabilityApi.poznachyty_poshkodzhenym"),
    success: tr("liabilityApi.instrument_poznacheno_iak_poshkodzhenyi"),
    withAmount: true,
    // Борг ще не визначений: сума порожня й обов'язкова, ціна лише підказка.
    emptyAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/damaged`, { compensationAmount: amount, note }),
  },
  lost: {
    title: tr("liabilityApi.poznachyty_vtrachenym"),
    success: tr("liabilityApi.instrument_poznacheno_iak_vtrachenyi"),
    withAmount: true,
    // Борг ще не визначений: сума порожня й обов'язкова, ціна лише підказка.
    emptyAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/lost`, { compensationAmount: amount, note }),
  },
  compensate: {
    title: tr("liabilityApi.vidshkodovano_pratsivnykom"),
    success: tr("liabilityApi.zobov_iazannia_zakryte_iak"),
    withAmount: true,
    run: (dp, r, { amount, note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/compensate`, { amount, note: note || null }),
  },
  "write-off": {
    title: tr("liabilityApi.spysaty_zbytok"),
    success: tr("liabilityApi.zbytok_spysano"),
    run: (dp, r, { note }) =>
      dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/write-off`, { note: note || null }),
  },
  "reject-claim": {
    title: tr("liabilityApi.vidkhylyty_kvytantsiiu"),
    hint: tr("liabilityApi.borh_lyshytsia_pratsivnyk_pobachyt"),
    success: tr("liabilityApi.kvytantsiiu_vidkhyleno"),
    run: (dp, r, { note }) => dp.patchAction(`${VALUATIONS_RESOURCE}/${r.id}/claim/reject`, { note }),
  },
  edit: {
    title: tr("liabilityApi.redahuvaty_zapys"),
    success: tr("liabilityApi.zapys_zberezheno"),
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
    title: tr("liabilityApi.vydalyty_zapys"),
    hint: tr("liabilityApi.zapys_pro_borh_i"),
    success: tr("liabilityApi.zapys_vydaleno"),
    noNote: true,
    run: (dp, r) => dp.delete(VALUATIONS_RESOURCE, { id: r.id, previousData: r }),
  },
};

// Залишкова вартість = ціна на момент видачі мінус знос (10% за рік володіння,
// але не більше 70%). Це орієнтир для поля «до відшкодування».
export const depreciatedValue = (record, now) => {
  if (!record?.priceAtAssignment) return 0;
  const startedAt = record.assignedAt ?? record.createdAt;
  const years = startedAt && now ? (now - new Date(startedAt).getTime()) / 31_536_000_000 : 0;
  const wear = Math.min(0.7, Math.max(0, years) * 0.1);
  return Math.round(record.priceAtAssignment * (1 - wear));
};
