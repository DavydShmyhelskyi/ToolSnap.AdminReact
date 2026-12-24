import { useEffect } from "react";
import { useGetOne } from "react-admin";
import { useFormContext, useWatch } from "react-hook-form";

/**
 * Після зміни типу чи бренду раніше вибрана модель уже не підходить, і сервер відхилив би запис:
 * прибираємо її, а сервер візьме узагальнену модель нового типу.
 */
export const useClearMismatch = (resource, source, fields) => {
  const modelId = useWatch({ name: source });
  const values = useWatch({ name: fields });
  const { setValue } = useFormContext();
  const { data: model } = useGetOne(resource, { id: modelId }, { enabled: Boolean(modelId) });
  const mismatch =
    Boolean(model) &&
    model.id === modelId &&
    fields.some((field, i) => values[i] && model[field] !== values[i]);

  useEffect(() => {
    if (mismatch) setValue(source, null, { shouldDirty: true });
  }, [mismatch, source, setValue]);
};
