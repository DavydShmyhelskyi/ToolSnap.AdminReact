import { tr } from "../../../i18n";
// Інструкція вкладки «Техніка й машини» (кнопка «і»). Опис колонок береться з поточної схеми сервера.
export const help = {
  purpose: tr("vehicles.zavantazhyty_mashyny_i_tekhniku"),
  notes: [
    tr("vehicles.kliuch_dlia_poshuku_naiavnoi"),
    tr("vehicles.vyd_marku_i_model"),
    tr("vehicles.oblik_napratsiuvannia_diie_lyshe"),
    tr("vehicles.status_obyraietsia_zi_spysku"),
  ],
  mistakes: [
    tr("vehicles.ne_vkazano_ni_derzhnomera"),
    tr("vehicles.model_ukazano_bez_marky"),
    tr("vehicles.rik_vypusku_ne_chotyrytsyfrovyi"),
    tr("vehicles.te_same_avto_zapysano"),
  ],
};
