import { tr } from "../i18n";
// Тексти позначок «потребує уваги» (коди сервера).
export const ATTENTION_CODES = {
  from_panel: tr("attention.oformleno_z_paneli"),
  low_quality: tr("attention.nyzka_iakist_foto"),
  far_from_location: tr("attention.daleko_vid_lokatsii"),
  no_location: tr("attention.bez_heopozytsii"),
  mock_location: tr("attention.pidroblena_heopozytsiia"),
  time_gap: tr("attention.rozbizhnist_u_chasi"),
  manual: tr("attention.ruchnyi_vybir"),
  wrong_tool: tr("attention.ne_toi_instrument"),
  wrong_model: tr("attention.insha_model"),
  unsure_model: tr("attention.model_pid_sumnivom"),
  not_verified: tr("attention.ne_perevireno"),
  verify_pending: tr("attention.zviriaietsia_z_foto"),
  nickname_mismatch: tr("attention.inshyi_za_klychkoiu"),
  vehicle_in_repair: tr("attention.vehicle_in_repair"),
  vehicle_in_service: tr("attention.vehicle_in_service"),
  self_approved: tr("attention.self_approved"),
};

export const ATTENTION_SEVERITIES = {
  red: tr("attention.chervona_poznachka"),
  orange: tr("attention.oranzheva_poznachka"),
  yellow: tr("attention.zhovta_poznachka"),
  gray: tr("attention.informatsiina_poznachka"),
};

const ACTIONS = {
  take: tr("attention.vziattia"),
  return: tr("attention.povernennia"),
  accept: tr("attention.pryiniattia_peredachi"),
  decide: tr("attention.decide"),
};

export const attentionText = (flag) => {
  const action = ACTIONS[flag.action] ?? flag.action;
  if (!flag.details) return action;
  if (flag.code === "far_from_location")
    return tr("attention.m_vid_lokatsii", { action, details: flag.details });
  if (flag.code.startsWith("vehicle_in_"))
    return tr("attention.vehicle_reason", { action, details: flag.details });
  return tr("attention.rozpiznano", { action, details: flag.details });
};

// Ресурс панелі → тип запису, до якого прив'язано позначки.
export const ATTENTION_SUBJECTS = {
  "tool-assignments": "tool_assignment",
  "tool-transfers": "tool_transfer",
  "vehicle-assignments": "vehicle_assignment",
  "vehicle-transfers": "vehicle_transfer",
  "fuel-logs": "fuel_log",
};

export const needsAttention = (flags, subjectType) =>
  new Set(
    flags
      .filter((f) => f.subjectType === subjectType && !f.reviewedAt && f.code !== "verify_pending")
      .map((f) => f.subjectId),
  );
