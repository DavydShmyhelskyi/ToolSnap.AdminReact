import {
  InfiniteList,
  SimpleList,
  Datagrid,
  TextField,
  BooleanField,
  FunctionField,
  ReferenceField,
  ReferenceInput,
  SelectInput,
  SearchInput,
  DateField,
  useRecordContext,
  useListContext,
  TopToolbar,
  CreateButton,
} from "react-admin";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { ExportButton } from "../../components/ExportButton";
import { StatusChip } from "../../components/StatusChips";

import { InfiniteListFooter } from "../../components/LoadMore";
import { roleLabel } from "../../utils/roles";
import { col, dateTime } from "../../components/tableTokens";
import { dateLocale, tr } from "../../i18n";
import { RowEditButton } from "../../components/RowButtons";
import { UserNameField } from "../../components/Thumb";
import { HiddenLabel } from "../../components/ColumnLabel";

const UserListActions = () => (
  <TopToolbar>
    <CreateButton label={tr("UserList.dodaty_pratsivnyka")} />
    <ExportButton filename="pracivnyky" />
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

const ActiveField = () => {
  const record = useRecordContext();
  if (!record) return null;
  return record.isActive ? (
    <StatusChip label={tr("UserList.aktyvnyi")} color="success" />
  ) : (
    <StatusChip label={tr("UserList.vymknenyi")} color="default" />
  );
};
ActiveField.defaultProps = { label: tr("UserList.stan") };

const userFilters = [
  <SearchInput source="q" alwaysOn placeholder={tr("UserList.poshuk_za_imenem_chy")} key="q" />,
  <ReferenceInput source="roleId" reference="roles" label={tr("UserList.rol")} key="role" alwaysOn>
    <SelectInput
      optionText={(role) => roleLabel(role.title)}
      label={tr("UserList.rol")}
      emptyText={tr("UserList.usi_roli")}
    />
  </ReferenceInput>,
];

// Телефон: стовпчик замість широкої таблиці (U7).
const UserSimpleList = () => (
  <SimpleList
    linkType="edit"
    primaryText={(record) => record.fullName}
    secondaryText={(record) =>
      record.username ? tr("UserList.lohin", { username: record.username }) : record.email || "—"
    }
    tertiaryText={(record) => (record.isActive ? tr("UserList.aktyvnyi") : tr("UserList.vymknenyi"))}
  />
);

export const UserList = () => {
  const narrow = useNarrowScreen();
  return (
    <InfiniteList
      disableSyncWithLocation
      perPage={50}
      pagination={<InfiniteListFooter />}
      actions={<UserListActions />}
      filters={userFilters}
      sort={{ field: "fullName", order: "ASC" }}
      title={tr("UserList.pratsivnyky")}
    >
      {narrow ? (
        <UserSimpleList />
      ) : (
        <Datagrid rowClick="edit" bulkActionButtons={false} size="small">
          <RowNumberField label={<HiddenLabel id="number" />} {...col("fit", "minor")} />
          <UserNameField source="fullName" label={tr("UserList.pib")} {...col("key")} />
          <TextField source="username" label={tr("UserList.lohin_2")} emptyText="—" {...col("minor2")} />
          <TextField source="phone" label={tr("UserList.telefon")} emptyText="—" />
          <TextField source="email" label={tr("UserList.poshta")} emptyText="—" />

          <ReferenceField
            source="roleId"
            reference="roles"
            sortable={false}
            label={tr("UserList.rol")}
            link={false}
          >
            <FunctionField render={(role) => roleLabel(role.title)} />
          </ReferenceField>

          <ActiveField label={tr("UserList.stan")} />
          <BooleanField
            source="confirmedEmail"
            label={tr("UserList.poshtu_pidtverdzheno")}
            {...col("fit", "minor")}
          />
          <DateField
            source="createdAt"
            label={tr("UserList.stvoreno")}
            {...dateTime(dateLocale())}
            {...col("fit", "minor")}
          />

          <RowEditButton label={<HiddenLabel id="actions" />} />
        </Datagrid>
      )}
    </InfiniteList>
  );
};
