import {
  SelectInput,
  useGetIdentity,
  useGetList,
  usePermissions,
  useRecordContext,
  required,
} from "react-admin";
import { isOwner, roleLabel } from "../../utils/roles";
import { tr } from "../../i18n";

// Замовник призначає адміністраторів і працівників, адміністратор — лише
// працівників; власну роль не змінює ніхто. Те саме перевіряє сервер.
export const RoleSelect = () => {
  const record = useRecordContext();
  const { permissions } = usePermissions();
  const { identity } = useGetIdentity();
  const { data = [], isPending } = useGetList("roles", {
    pagination: { page: 1, perPage: 100 },
  });

  const assignable = isOwner(permissions) ? ["admin", "worker"] : ["worker"];
  const current = data.find((role) => role.id === record?.roleId);
  const locked =
    Boolean(record?.id) &&
    (record.id === identity?.id || (current && !assignable.includes(current.title)));

  return (
    <SelectInput
      source="roleId"
      label={tr("RoleSelect.rol")}
      optionText={(role) => roleLabel(role.title)}
      choices={data.filter((role) => assignable.includes(role.title) || role.id === current?.id)}
      isPending={isPending}
      disabled={locked}
      validate={[required()]}
      fullWidth
    />
  );
};
