import { EditButton, DeleteButton, ShowButton, useTranslate } from "react-admin";

// Кнопки рядка списку без видимого тексту, але з назвою для скрінрідера й підказкою.
// Класи колонки читає Datagrid; до самої кнопки (і в DOM) вони не йдуть.
const COLUMN_PROPS = ["cellClassName", "headerClassName", "textAlign"];
const buttonProps = (props) =>
  Object.fromEntries(Object.entries(props).filter(([key]) => !COLUMN_PROPS.includes(key)));

export const RowEditButton = (props) => {
  const name = useTranslate()("ra.action.edit");
  return <EditButton {...buttonProps(props)} label="" aria-label={name} title={name} />;
};

export const RowShowButton = (props) => {
  const name = useTranslate()("ra.action.show");
  return <ShowButton {...buttonProps(props)} label="" aria-label={name} title={name} />;
};

export const RowDeleteButton = (props) => {
  const name = useTranslate()("ra.action.delete");
  return <DeleteButton {...buttonProps(props)} label="" aria-label={name} title={name} />;
};
