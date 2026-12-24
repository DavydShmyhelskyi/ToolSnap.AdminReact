import { useMemo } from "react";
import { AutocompleteInput, useGetList } from "react-admin";
import { useWatch } from "react-hook-form";
import { tr } from "../i18n";
import { detectionLabel, toolChoiceLabel } from "./choiceLabels";

const ALL = { pagination: { page: 1, perPage: 1000 }, sort: { field: "title", order: "ASC" } };
const TOOLS = { pagination: { page: 1, perPage: 5000 }, sort: { field: "serialNumber", order: "ASC" } };

// Вибір із пошуком для довгих довідників (люди, інструменти, об'єкти, техніка, моделі):
// ставиться замість SelectInput усередині ReferenceInput. Пошук виконує список ресурсу,
// тож знаходяться й записи поза першою порцією.
export const SearchSelect = ({ optionText, ...props }) => (
  <AutocompleteInput
    optionText={typeof optionText === "string" ? (row) => row?.[optionText] || row?.vin || "—" : optionText}
    noOptionsText={tr("ToolCreate.nichoho_ne_znaideno")}
    filterToQuery={(q) => (q ? { q } : {})}
    {...props}
  />
);

const useTitles = (resource) => {
  const { data } = useGetList(resource, ALL);
  return useMemo(() => new Map((data ?? []).map((row) => [row.id, row.title])), [data]);
};

// Список береться цілком (сервер віддає до 5000 записів): шукаємо за всім підписом, зокрема за
// назвою моделі, якої серверний пошук інструментів не знає.
export const ToolSelect = ({ source = "toolId", ...props }) => {
  const models = useTitles("models");
  const { data, isPending } = useGetList("tools", TOOLS);
  return (
    <AutocompleteInput
      source={source}
      choices={(data ?? []).map((tool) => ({ id: tool.id, name: toolChoiceLabel(tool, models) }))}
      isPending={isPending}
      noOptionsText={tr("ToolCreate.nichoho_ne_znaideno")}
      {...props}
    />
  );
};

// Розпізнавання для ручної видачі. Коли інструмент вибрано, лишаються записи того самого
// типу: розпізнавання дриля для видачі пилки — помилка.
export const DetectionSelect = ({ source, toolSource = "toolId", ...props }) => {
  const types = useTitles("tool-types");
  const models = useTitles("models");
  const toolId = useWatch({ name: toolSource });
  const { data: tools } = useGetList("tools", TOOLS);
  const typeId = (tools ?? []).find((tool) => tool.id === toolId)?.toolTypeId;
  // За типом фільтрує сервер: інакше потрібне розпізнавання могло не потрапити в межу списку.
  const { data, isPending } = useGetList("detected-tools", {
    pagination: { page: 1, perPage: 5000 },
    sort: { field: "id", order: "ASC" },
    filter: typeId ? { toolTypeId: typeId } : {},
  });

  const choices = (data ?? [])
    .filter((row) => !typeId || row.toolTypeId === typeId)
    .map((row) => ({ id: row.id, name: detectionLabel(row, types, models) }));

  return (
    <AutocompleteInput
      source={source}
      choices={choices}
      isPending={isPending}
      noOptionsText={tr("ToolCreate.nichoho_ne_znaideno")}
      {...props}
    />
  );
};
