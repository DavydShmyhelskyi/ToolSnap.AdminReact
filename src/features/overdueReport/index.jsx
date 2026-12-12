import { Resource } from "react-admin";
import { OverdueReportList } from "./OverdueReportList";
import { tr } from "../../i18n";

// Звіт лише для читання: GET /overdue-report.
export const OverdueReportResource = () => (
  <Resource
    name="overdue-report"
    list={OverdueReportList}
    options={{ label: tr("index.prostrochennia") }}
  />
);
