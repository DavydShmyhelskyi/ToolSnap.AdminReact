import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import {
  Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  Switch, Typography,
} from "@mui/material";
import { tr } from "../../i18n";
import { enterShowcase, leaveShowcase, showcaseUser } from "./showcase";

const useShowcase = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
  const run = async (path) => {
    setBusy(true);
    const answer = await dataProvider.sendJson("POST", path, {});
    if (answer.ok) return enterShowcase(answer.data);
    setBusy(false);
    notify(answer.message, { type: "error" });
  };
  return { busy, enter: () => run("showcase"), reset: () => run("showcase/reset") };
};

const ResetButton = ({ busy, onReset, ...props }) => {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button {...props} disabled={busy} onClick={() => setAsking(true)}>
        {tr(busy ? "showcase.preparing" : "showcase.reset")}
      </Button>
      <Dialog open={asking} onClose={() => setAsking(false)} maxWidth="xs" aria-labelledby="showcase-reset">
        <DialogTitle id="showcase-reset">{tr("showcase.reset_title")}</DialogTitle>
        <DialogContent><Typography>{tr("showcase.reset_text")}</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setAsking(false)}>{tr("showcase.cancel")}</Button>
          <Button variant="contained" onClick={() => { setAsking(false); onReset(); }}>{tr("showcase.reset")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

/** Смуга вгорі кожної сторінки: видно, що дані вигадані, і як повернутися. */
export const ShowcaseBanner = () => {
  const { busy, reset } = useShowcase();
  if (!showcaseUser()) return null;
  return (
    <Alert severity="info" sx={{ mb: 2, alignItems: "center" }} action={
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <ResetButton busy={busy} onReset={reset} color="inherit" size="small" />
        <Button color="inherit" size="small" onClick={leaveShowcase}>{tr("showcase.leave")}</Button>
      </Box>
    }>
      {tr("showcase.banner")}
    </Alert>
  );
};

export const ShowcasePage = () => {
  const { busy, enter, reset } = useShowcase();
  const on = Boolean(showcaseUser());
  return (
    <Box sx={{ p: 2, maxWidth: 720 }}>
      <Title title={tr("showcase.title")} />
      <Card>
        <CardContent sx={{ display: "grid", gap: 2 }}>
          <FormControlLabel
            control={<Switch checked={on} disabled={busy} onChange={() => (on ? leaveShowcase() : enter())} />}
            label={tr(busy ? "showcase.preparing" : "showcase.switch")}
          />
          <Typography>{tr("showcase.about")}</Typography>
          <Typography variant="body2" color="text.secondary">{tr("showcase.safe")}</Typography>
          {on && <ResetButton busy={busy} onReset={reset} variant="outlined" sx={{ justifySelf: "start" }} />}
        </CardContent>
      </Card>
    </Box>
  );
};
