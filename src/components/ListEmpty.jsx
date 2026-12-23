import { ListNoResults, useListContext } from "react-admin";
import { QueryState } from "./QueryState";

/** Список без рядків. Коли сервер відмовив, каже про це, а не «записів немає»: дані нікуди не зникли. */
export const ListEmpty = ({ children = <ListNoResults /> }) => {
  const { error, refetch } = useListContext();
  return error ? <QueryState query={{ isError: true, error, refetch }} /> : children;
};
