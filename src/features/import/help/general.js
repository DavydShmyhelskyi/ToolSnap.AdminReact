import { tr } from "../../../i18n";
// Загальна інструкція з імпорту (кнопка «і» біля назви розділу).
export const generalHelp = {
  title: tr("general.import_z_excel"),
  intro:
    tr("general.import_dozvoliaie_zavantazhyty_bahato") +
    tr("general.importuvaty_mozhut_lyshe_zamovnyk"),
  steps: [
    tr("general.oberit_vkladku_z_potribnym"),
    tr("general.zapovnit_shablon_u_excel"),
    tr("general.zberezhit_fail_u_formati"),
    tr("general.perehliante_perevirku_skilky_zapysiv"),
    tr("general.iakshcho_pomylok_nemaie_natysnit"),
  ],
  rules: [
    tr("general.use_abo_nichoho_iakshcho"),
    tr("general.naiavni_zapysy_rozpiznaiutsia_za"),
    tr("general.povtorne_zavantazhennia_toho_samoho"),
    tr("general.import_zakrytyi_poky_nemaie"),
    tr("general.use_shcho_vy_importuiete"),
  ],
  limits: (maxRows, maxMegabytes) => [
    tr("general.ne_bilshe_riadkiv_iz", { maxRows }),
    tr("general.rozmir_failu_ne_bilshyi", { maxMegabytes }),
    tr("general.pryimaietsia_lyshe_format_xlsx"),
    tr("general.klitynka_ne_mozhe_pochynatysia"),
  ],
  notImported:
    tr("general.foto_i_inshi_faily"),
};
