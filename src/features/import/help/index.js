import { help as locations } from "./locations";
import { help as tools } from "./tools";
import { help as vehicles } from "./vehicles";
import { help as workers } from "./workers";

export { generalHelp } from "./general";

// Ключ збігається з типом імпорту на сервері.
export const typeHelp = {
  tools,
  locations,
  workers,
  vehicles,
};
