import { Box } from "@mui/material";
import { tr } from "../i18n";

const HIDDEN = {
  position: "absolute",
  width: "1px",
  height: "1px",
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
};

// Назва службової колонки лише для скрінрідера: на екрані заголовок порожній, а в експорт
// така колонка не потрапляє (utils/exportUtils.js).
export const HiddenLabel = ({ id }) => (
  <Box component="span" sx={HIDDEN} data-export="skip">
    {tr(`columns.${id}`)}
  </Box>
);
