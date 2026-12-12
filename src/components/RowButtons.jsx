import { EditButton, DeleteButton, useTranslate } from "react-admin";

// Кнопки рядка списку без видимого тексту, але з назвою для скрінрідера й підказкою.

export const RowEditButton = (props) => {
  const name = useTranslate()("ra.action.edit");
  return <EditButton {...props} label="" aria-label={name} title={name} />;
};

export const RowDeleteButton = (props) => {
  const name = useTranslate()("ra.action.delete");
  return <DeleteButton {...props} label="" aria-label={name} title={name} />;
};
