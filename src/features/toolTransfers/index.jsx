import { Resource } from "react-admin";
import { ToolTransferList } from "./ToolTransferList";

// Лише перегляд: створення/прийняття/відхилення передач відбувається в
// мобільному застосунку працівника.
export const ToolTransferResource = () => (
  <Resource name="tool-transfers" list={ToolTransferList} options={{ label: "Передачі" }} />
);
