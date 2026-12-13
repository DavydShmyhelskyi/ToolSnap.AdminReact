import { useRecordContext } from "react-admin";
import { dateLocale } from "../i18n";
import { dateTime } from "./tableTokens";

// Дата в таблиці без секунд. В експорт іде повна — із секундами, як і раніше.
export const TableDateField = ({ source, emptyText = "" }) => {
  const record = useRecordContext();
  const value = record?.[source];
  if (!value) return <span>{emptyText}</span>;
  const date = new Date(value);
  return (
    <span data-export-value={date.toLocaleString()}>
      {date.toLocaleString(dateLocale(), dateTime().options)}
    </span>
  );
};
