import { tr } from "../../../i18n";
// Інструкція вкладки «Локації» (кнопка «і»). Опис колонок береться з поточної схеми сервера.
export const help = {
  purpose: tr("locations.zavantazhyty_ob_iekty_i"),
  notes: [
    tr("locations.kliuch_nazva_lokatsii"),
    tr("locations.koordynaty_neobov_iazkovi_iakshcho"),
    tr("locations.koordynaty_potribni_dlia_karty"),
    tr("locations.shyrota_vid_90_do"),
    tr("locations.typ_lokatsii_maie_buty"),
  ],
  mistakes: [
    tr("locations.koordynaty_pominiano_mistsiamy_shyrota"),
    tr("locations.typ_lokatsii_ne_zi"),
    tr("locations.porozhnia_nazva_abo_nazva"),
  ],
};
