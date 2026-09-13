import {
  List,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  EditButton,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
  AutocompleteInput,
} from "react-admin";
import { Fade } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { ToolStatusChipField } from "../../components/StatusChips";
import { ToolAvailabilityField, CurrentHolderField } from "../../components/ToolHoldingFields";
import { ViewModeToggle } from "../../components/ViewModeToggle";
import { CardGrid } from "../../components/cards/CardGrid";
import { ToolCard } from "../../components/cards/ToolCard";
import { useViewMode, VIEW_CARDS } from "../../hooks/useViewMode";

import { ListPagination } from "../../components/ListPagination";
import { COL } from "../../components/tableTokens";
import { TruncatedTextField } from "../../components/TableColumns";

const ToolListActions = ({ view, onViewChange }) => (
  <TopToolbar>
    <CreateButton label="Додати інструмент" />
    <ExportButton filename="instrumenty" />
    <ViewModeToggle value={view} onChange={onViewChange} />
  </TopToolbar>
);

const RowNumberField = () => {
  const record = useRecordContext();
  const { data } = useListContext();
  if (!record || !data) return null;
  const index = data.findIndex((r) => r.id === record.id);
  return <span>{index + 1}</span>;
};
RowNumberField.defaultProps = { label: "#" };

// Фільтри каталогу: пошук + тип + підтип + статус наявності.
const toolFilters = [
  <SearchInput source="q" alwaysOn placeholder="Пошук за серійним номером" key="q" />,
  // Типів уже дев'ять і список зростатиме — пошук зручніший за випадний.
  <ReferenceInput source="toolTypeId" reference="tool-types" label="Тип" key="type" alwaysOn>
    <AutocompleteInput
      optionText="title"
      label="Тип"
      emptyText="Усі типи"
      noOptionsText="Нічого не знайдено"
    />
  </ReferenceInput>,
  // Підтип — чим працює: електричний / бензиновий / ручний.
  <ReferenceInput source="toolSubtypeId" reference="tool-subtypes" label="Підтип" key="subtype" alwaysOn>
    <SelectInput optionText="title" label="Підтип" emptyText="Усі підтипи" />
  </ReferenceInput>,
  <ReferenceInput source="toolStatusId" reference="tool-statuses" label="Статус" key="status" alwaysOn>
    <SelectInput optionText="title" label="Статус" emptyText="Усі статуси" />
  </ReferenceInput>,
];

// Обидва вигляди ведуть на один екран деталей (історія + мапа + фото детекції).
const ToolDatagrid = () => (
  <Datagrid rowClick="show" bulkActionButtons={false} size="small">
    <RowNumberField {...COL.fit} />
    <TextField source="serialNumber" label="Серійний номер" {...COL.fit} />

    {/* Модель і категорія — гнучкі текстові колонки: ділять залишок ширини. */}
    <ReferenceField source="modelId" reference="models" label="Модель" link={false} {...COL.growLg}>
      <TruncatedTextField source="title" />
    </ReferenceField>

    {/* Категорія інструмента = довідник tool-types */}
    <ReferenceField source="toolTypeId" reference="tool-types" label="Тип" link={false} {...COL.grow}>
      <TruncatedTextField source="title" />
    </ReferenceField>

    <ToolStatusChipField source="toolStatusId" label="Статус" {...COL.fit} />
    <ToolAvailabilityField label="Наявність" {...COL.fit} />
    <CurrentHolderField label="Хто тримає" {...COL.grow} />

    <NumberField
      source="price"
      label="Ціна, ₴"
      options={{ style: "currency", currency: "UAH", maximumFractionDigits: 0 }}
      {...COL.num}
    />

    <EditButton label="" {...COL.fit} />
  </Datagrid>
);

export const ToolList = () => {
  const [view, setView] = useViewMode("tools");

  return (
    <List pagination={<ListPagination />}
      actions={<ToolListActions view={view} onViewChange={setView} />}
      filters={toolFilters}
      sort={{ field: "createdAt", order: "DESC" }}
      title="Каталог інструменту"
    >
      {/* key змушує Fade перезапуститись при зміні вигляду */}
      <Fade in key={view} timeout={220}>
        <div>{view === VIEW_CARDS ? <CardGrid><ToolCard /></CardGrid> : <ToolDatagrid />}</div>
      </Fade>
    </List>
  );
};
