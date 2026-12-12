import { Resource } from "react-admin";
import { DetectedToolList } from "./DetectedToolList";
import { DetectedToolCreate } from "./DetectedToolCreate";

// Сервер не має PUT /detected-tools/{id} — редагування немає за дизайном.
export const DetectedToolResource = () => (
  <Resource
    name="detected-tools"
    list={DetectedToolList}
    create={DetectedToolCreate}
    options={{ label: "Розпізнане" }}
  />
);
