import {
  InfiniteList,
  Datagrid,
  TextField,
  NumberField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
  AutocompleteInput,
} from "react-admin";
import { Fade } from "@mui/material";
import { ExportButton } from "../../components/ExportButton";
import { ToolMarkFilter, ToolStateField } from "../../components/ToolState";
import { CurrentHolderField } from "../../components/ToolHoldingFields";
import { LabelsButton } from "./LabelsButton";
import { ViewModeToggle } from "../../components/ViewModeToggle";
import { CardGrid } from "../../components/cards/CardGrid";
import { ToolCard } from "../../components/cards/ToolCard";
import { useViewMode, VIEW_CARDS } from "../../hooks/useViewMode";

import { InfiniteListFooter } from "../../components/LoadMore";
import { COL, col } from "../../components/tableTokens";
import { TruncatedTextField } from "../../components/TableColumns";
import { dateLocale, tr } from "../../i18n";
import { RowEditButton } from "../../components/RowButtons";
import { ThumbField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";

const ToolListActions = ({ view, onViewChange }) => {
  const { filterValues, total } = useListContext();
  return (
    <TopToolbar>
      <CreateButton label={tr("ToolList.dodaty_instrument")} />
      <LabelsButton filter={filterValues} total={total} />
      <ExportButton filename="instrumenty" />
      <ViewModeToggle value={view} onChange={onViewChange} />
    </TopToolbar>
  );
};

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
  <SearchInput source="q" alwaysOn placeholder={tr("ToolList.poshuk_za_seriinym_nomerom")} key="q" />,
  // Типів уже дев'ять і список зростатиме — пошук зручніший за випадний.
  <ReferenceInput source="toolTypeId" reference="tool-types" label={tr("ToolList.typ")} key="type" alwaysOn>
    <AutocompleteInput
      optionText="title"
      label={tr("ToolList.typ")}
      emptyText={tr("ToolList.usi_typy")}
      noOptionsText={tr("ToolList.nichoho_ne_znaideno")}
    />
  </ReferenceInput>,
  // Підтип — чим працює: електричний / бензиновий / ручний.
  <ReferenceInput
    source="toolSubtypeId"
    reference="tool-subtypes"
    label={tr("ToolList.pidtyp")}
    key="subtype"
    alwaysOn
  >
    <SelectInput optionText="title" label={tr("ToolList.pidtyp")} emptyText={tr("ToolList.usi_pidtypy")} />
  </ReferenceInput>,
  <ToolMarkFilter source="toolStatusId" key="status" alwaysOn />,
];

// Чотири фільтри й три кнопки мають стати в один рядок на ширині 1280.
const narrowFilters = {
  "& .filter-field .MuiAutocomplete-root.MuiAutocomplete-root": { minWidth: 0 },
  "@media (min-width: 600px) and (max-width: 1439.95px)": {
    "& .RaFilterForm-root, & .filter-field .RaFilterFormInput-body": { columnGap: 0 },
    "& .filter-field": { marginRight: 0.25 },
    "& .filter-field .MuiFormControl-root": { minWidth: 0, width: 118 },
    // «Усі типи» з кнопками очищення й списку не має обрізатися.
    "& .filter-field[data-source='toolTypeId'] .MuiFormControl-root": { width: 146 },
    "& .filter-field[data-source='q'] .MuiFormControl-root": { width: 179 },
  },
};

// Обидва вигляди ведуть на один екран деталей (історія + мапа + фото детекції).
const ToolDatagrid = () => (
  <Datagrid rowClick="show" bulkActionButtons={false} size="small">
    <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />
    <ThumbField kind="tool" source="id" label={<HiddenLabel id="photo" />} sortable={false} {...COL.fit} />
    <TextField source="nickname" label={tr("nickname.name")} emptyText="—" {...COL.fit} />
    <TextField source="serialNumber" label={tr("ToolList.seriinyi_nomer")} {...col("fit", "key")} />

    {/* Модель і категорія — гнучкі текстові колонки: ділять залишок ширини. */}
    <ReferenceField
      source="modelId"
      reference="models"
      sortable={false}
      label={tr("ToolList.model")}
      link={false}
      {...COL.growLg}
    >
      <TruncatedTextField source="title" />
    </ReferenceField>

    {/* Категорія інструмента = довідник tool-types */}
    <ReferenceField
      source="toolTypeId"
      reference="tool-types"
      sortable={false}
      label={tr("ToolList.typ")}
      link={false}
      {...col("grow", "minor")}
    >
      <TruncatedTextField source="title" />
    </ReferenceField>

    <ToolStateField label={tr("StatusChips.stan")} {...COL.fit} />
    <CurrentHolderField label={tr("ToolList.khto_trymaie")} {...COL.grow} />

    <NumberField
      source="price"
      label={tr("ToolList.tsina")}
      locales={dateLocale()}
      options={{ style: "currency", currency: "UAH", maximumFractionDigits: 0 }}
      {...col("num", "minor")}
    />

    <RowEditButton label={<HiddenLabel id="actions" />} {...COL.fit} />
  </Datagrid>
);

export const ToolList = () => {
  const [view, setView] = useViewMode("tools");

  return (
    <InfiniteList
      perPage={50}
      pagination={<InfiniteListFooter />}
      actions={<ToolListActions view={view} onViewChange={setView} />}
      filters={toolFilters}
      sx={narrowFilters}
      sort={{ field: "createdAt", order: "DESC" }}
      title={tr("ToolList.kataloh_instrumentu")}
    >
      {/* key змушує Fade перезапуститись при зміні вигляду */}
      <Fade in key={view} timeout={220}>
        <div>
          {view === VIEW_CARDS ? (
            <CardGrid>
              <ToolCard />
            </CardGrid>
          ) : (
            <ToolDatagrid />
          )}
        </div>
      </Fade>
    </InfiniteList>
  );
};
