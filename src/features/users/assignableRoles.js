import { useGetIdentity, useGetList, usePermissions, useRecordContext } from "react-admin";
import { isOwner } from "../../utils/roles";

// Власник компанії керує адміністраторами й працівниками, адміністратор — лише працівниками (так само на сервері).
export const useAssignableRoles = () =>
  isOwner(usePermissions().permissions) ? ["admin", "worker"] : ["worker"];

/** Чи може користувач панелі змінювати відкритий запис працівника. Поки ролі не прийшли — вважаємо, що так. */
export const useCanManageUser = () => {
  const record = useRecordContext();
  const assignable = useAssignableRoles();
  const { identity } = useGetIdentity();
  const { data } = useGetList("roles", { pagination: { page: 1, perPage: 100 } });
  const role = data?.find((row) => row.id === record?.roleId)?.title;
  return !record || !role || record.id === identity?.id || assignable.includes(role);
};
