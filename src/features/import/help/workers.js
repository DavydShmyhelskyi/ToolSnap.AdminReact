import { tr } from "../../../i18n";
// Інструкція вкладки «Працівники» (кнопка «і»). Опис колонок береться з поточної схеми сервера.
export const help = {
  purpose: tr("workers.stvoryty_oblikovi_zapysy_pratsivnykiv"),
  notes: [
    tr("workers.kliuch_lohin_unikalnyi_u"),
    tr("workers.tymchasovi_paroli_pokazuiutsia_lyshe"),
    tr("workers.pratsivnyk_zminyt_parol_pry"),
    tr("workers.rol_pratsivnyk_typovo_mozhna"),
    tr("workers.pry_onovlenni_zminiuiutsia_pib"),
  ],
  mistakes: [
    tr("workers.lohin_uzhe_zainiatyi_inshoiu"),
    tr("workers.telefon_chy_poshta_vzhe"),
    tr("workers.lohin_iz_kyrylytseiu_chy"),
  ],
};
