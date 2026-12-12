import { Resource } from "react-admin";
import { ToolValuationList } from "./ToolValuationList";
import { tr } from "../../i18n";

// Оцінка втрат: перегляд матеріальної відповідальності + дії життєвого циклу
// (втрачено / пошкоджено / відшкодовано / списано). Створення записів
// відбувається автоматично при видачі інструмента.
export const ToolValuationResource = () => (
  <Resource name="tool-valuations" list={ToolValuationList} options={{ label: tr("index.otsinka_vtrat") }} />
);
