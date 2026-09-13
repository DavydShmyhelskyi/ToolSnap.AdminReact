import { ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import { useTranslate } from "react-admin";
import { VIEW_CARDS, VIEW_LIST } from "../hooks/useViewMode";

// Перемикач «Список / Картки» для тулбара екранів-списків.
export const ViewModeToggle = ({ value, onChange }) => {
  const translate = useTranslate();

  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      size="small"
      onChange={(_event, next) => onChange(next)}
      sx={{ ml: 1 }}
    >
      <Tooltip title={translate("toolsnap.view.list")}>
        <ToggleButton value={VIEW_LIST} aria-label={translate("toolsnap.view.list")}>
          <ViewListRoundedIcon fontSize="small" />
        </ToggleButton>
      </Tooltip>
      <Tooltip title={translate("toolsnap.view.cards")}>
        <ToggleButton value={VIEW_CARDS} aria-label={translate("toolsnap.view.cards")}>
          <GridViewRoundedIcon fontSize="small" />
        </ToggleButton>
      </Tooltip>
    </ToggleButtonGroup>
  );
};
