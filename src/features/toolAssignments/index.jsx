import { Resource } from "react-admin";
import { ToolAssignmentList } from "./ToolAssignmentList";
import { ToolAssignmentShow } from "./ToolAssignmentShow";
import { ToolAssignmentCreate } from "./ToolAssignmentCreate";
import { tr } from "../../i18n";

// PUT /tool-assignments/{id} на сервері немає: замість Edit — перегляд
// з точковою дією «термін повернення» (PATCH /{id}/due).
export const ToolAssignmentResource = () => (
  <Resource
    name="tool-assignments"
    list={ToolAssignmentList}
    show={ToolAssignmentShow}
    create={ToolAssignmentCreate}
    options={{ label: tr("index.vydachi") }}
  />
);
