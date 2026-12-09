import { help as brands } from "./brands";
import { help as locations } from "./locations";
import { help as models } from "./models";
import { help as toolTypes } from "./toolTypes";
import { help as tools } from "./tools";
import { help as workers } from "./workers";

export { generalHelp } from "./general";

// Ключ збігається з типом імпорту на сервері.
export const typeHelp = {
  tools,
  locations,
  workers,
  brands,
  "tool-types": toolTypes,
  models,
};
