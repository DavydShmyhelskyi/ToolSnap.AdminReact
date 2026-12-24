import { useState } from "react";
import { useDataProvider, useNotify, useRefresh } from "react-admin";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { tr } from "../../i18n";

// Кличку задає лише адміністратор: унікальна в компанії, з поясненням для розпізнавання.
export const NicknameButton = ({ record }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const refresh = useRefresh();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({ nickname: "", note: "", inGemini: false });

  const start = () => {
    setValues({
      nickname: record.nickname ?? "",
      note: record.nicknameNote ?? "",
      inGemini: Boolean(record.nicknameInGemini),
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    const result = await dataProvider.sendJson("PUT", `tools/${record.id}/nickname`, values);
    if (!result.ok) return notify(result.message, { type: "error" });
    setOpen(false);
    refresh();
  };

  return (
    <>
      <Button size="small" sx={{ justifySelf: "start" }} onClick={start}>
        {record.nickname ? tr("nickname.change") : tr("nickname.set")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{tr("nickname.title")}</DialogTitle>
        <form onSubmit={save}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <TextField
              size="small"
              label={tr("nickname.name")}
              value={values.nickname}
              slotProps={{ htmlInput: { maxLength: 60 } }}
              onChange={(e) => setValues({ ...values, nickname: e.target.value })}
            />
            <TextField
              size="small"
              label={tr("nickname.note")}
              value={values.note}
              slotProps={{ htmlInput: { maxLength: 300 } }}
              onChange={(e) => setValues({ ...values, note: e.target.value })}
            />
            <FormControlLabel
              label={tr("nickname.in_gemini")}
              control={
                <Checkbox
                  checked={values.inGemini}
                  onChange={(e) => setValues({ ...values, inGemini: e.target.checked })}
                />
              }
            />
          </DialogContent>
          <DialogActions>
            <Button type="button" onClick={() => setOpen(false)}>
              {tr("damage.close")}
            </Button>
            <Button type="submit" variant="contained">
              {tr("common.save")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};
