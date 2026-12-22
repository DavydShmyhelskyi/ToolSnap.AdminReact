// Інструмент у списку впізнають за моделлю, а не лише за серійним номером.
export const toolChoiceLabel = (tool, models) =>
  [tool?.nickname, tool?.serialNumber, models.get(tool?.modelId)].filter(Boolean).join(" · ") || "—";

export const detectionLabel = (row, types, models) =>
  [
    types.get(row.toolTypeId) ?? row.typeText,
    row.isGenericModel ? row.modelText : (models.get(row.modelId) ?? row.modelText),
    row.serialNumber,
    `${Math.round((row.confidence ?? 0) * 100)}%`,
  ]
    .filter(Boolean)
    .join(" · ");
