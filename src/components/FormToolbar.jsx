import { DeleteButton, SaveButton, Toolbar, useCreatePath, useResourceContext } from "react-admin";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tr } from "../i18n";

const CancelButton = () => {
  const navigate = useNavigate();
  const createPath = useCreatePath();
  const resource = useResourceContext();
  return (
    <Button color="inherit" onClick={() => navigate(createPath({ resource, type: "list" }))}>
      {tr("form.cancel")}
    </Button>
  );
};

/** Панель під формою: зберегти, повернутися до списку без змін, а видалення — окремо праворуч. */
export const FormToolbar = (props) => (
  <Toolbar {...props}>
    <SaveButton />
    <Box sx={{ ml: 1 }}>
      <CancelButton />
    </Box>
    <Box sx={{ flexGrow: 1 }} />
    <DeleteButton />
  </Toolbar>
);
