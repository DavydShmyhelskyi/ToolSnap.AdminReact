import { tr } from "../../../i18n";
// Інструкція вкладки «Інструменти» (кнопка «і»). Опис колонок береться з поточної схеми сервера.
export const help = {
  purpose: tr("tools.zavantazhyty_park_instrumentiv_typ"),
  notes: [
    tr("tools.kliuch_dlia_poshuku_naiavnoho"),
    tr("tools.instrument_bez_seriinoho_nomera"),
    tr("tools.typ_brend_i_model"),
    tr("tools.tsina_potribna_dlia_otsinky"),
  ],
  mistakes: [
    tr("tools.toi_samyi_brend_chy"),
    tr("tools.model_ukazano_bez_brenda"),
    tr("tools.tsina_z_tekstom_napryklad"),
    tr("tools.odnakovi_seriini_nomery_u"),
  ],
};
