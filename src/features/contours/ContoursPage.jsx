import { useState } from "react";
import { Title, useDataProvider, useNotify, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Box, Button, Card, CardContent, Checkbox, FormControlLabel, MenuItem, TextField, Typography } from "@mui/material";
import { isAppDeveloper } from "../../utils/roles";
import { dictName, tr } from "../../i18n";

const SIDES = ["front", "back", "left", "right"];
const RULE_SIDES = [...SIDES, "dashboard"];

const Preview = ({ path }) => (
  <Box component="svg" viewBox="0 0 100 60" role="img" aria-label={tr("contours.preview")}
    sx={{ width: 120, height: 72, color: "primary.main", border: 1, borderColor: "divider", borderRadius: 1 }}>
    {path && <path d={path} fill="none" stroke="currentColor" strokeWidth="1.2" />}
  </Box>
);

const Picker = ({ label, value, options, onChange }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
    <TextField select size="small" sx={{ minWidth: 200 }} label={label} value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}>
      <MenuItem value="">{tr("contours.none")}</MenuItem>
      {options.map((c) => <MenuItem key={c.id} value={c.id}>{dictName(c.id, c.title)}</MenuItem>)}
    </TextField>
    <Preview path={options.find((c) => c.id === value)?.path} />
  </Box>
);

// Бібліотеку поповнює лише розробник.
const Library = ({ set, reload }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [draft, setDraft] = useState({ kind: "tool", title: "", side: "any", path: "" });

  const add = async () => {
    const result = await dataProvider.sendJson("POST", "contours", draft);
    if (!result.ok) return notify(result.message, { type: "error" });
    setDraft({ ...draft, title: "", path: "" });
    reload();
  };

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
        <TextField select size="small" label={tr("contours.kind")} value={draft.kind}
          onChange={(e) => setDraft({ ...draft, kind: e.target.value, side: e.target.value === "tool" ? "any" : "front" })}>
          <MenuItem value="tool">{tr("damage.tool")}</MenuItem>
          <MenuItem value="vehicle">{tr("damage.vehicle")}</MenuItem>
        </TextField>
        {draft.kind === "vehicle" && (
          <TextField select size="small" label={tr("contours.side")} value={draft.side}
            onChange={(e) => setDraft({ ...draft, side: e.target.value })}>
            {SIDES.map((s) => <MenuItem key={s} value={s}>{tr(`contours.side.${s}`)}</MenuItem>)}
          </TextField>
        )}
        <TextField size="small" label={tr("contours.name")} value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <TextField size="small" sx={{ minWidth: 300 }} label={tr("contours.path")} value={draft.path}
          onChange={(e) => setDraft({ ...draft, path: e.target.value })} helperText={tr("contours.path_hint")} />
        <Preview path={draft.path} />
        <Button variant="contained" onClick={add} disabled={!draft.title.trim() || !draft.path.trim()}>
          {tr("contours.add")}
        </Button>
      </Box>
      <Box sx={{ display: "grid", gap: 1, gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
        {set.contours.map((c) => (
          <Card key={c.id}>
            <CardContent sx={{ display: "grid", gap: 0.5 }}>
              <Preview path={c.path} />
              <Typography variant="body2">
                {dictName(c.id, c.title)}{c.side !== "any" ? ` · ${tr(`contours.side.${c.side}`)}` : ""}
              </Typography>
              <Button size="small" color="error"
                onClick={async () => { await dataProvider.deleteAction(`contours/${c.id}`); reload(); }}>
                {tr("contours.remove")}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

// Компанія вибирає контури й обов'язкові сторони.
const Company = ({ set, reload }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const list = (path) => async () => {
    const data = await dataProvider.getResource(path);
    return Array.isArray(data) ? data : [];
  };
  const categories = useQuery({ queryKey: ["vehicle-categories-all"], queryFn: list("vehicle-categories") });
  const toolTypes = useQuery({ queryKey: ["tool-types-all"], queryFn: list("tool-types") });
  const [category, setCategory] = useState("");

  const put = async (path, body) => {
    const result = await dataProvider.sendJson("PUT", path, body);
    if (!result.ok) return notify(result.message, { type: "error" });
    reload();
  };

  const selected = categories.data?.find((c) => c.id === category);
  const rule = set.rules.find((r) => r.vehicleCategoryId === category)?.sides
    ?? (selected?.usageUnit === "None" ? SIDES : RULE_SIDES);

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{tr("damage.vehicle")}</Typography>
        <TextField select size="small" sx={{ maxWidth: 320 }} label={tr("contours.category")} value={category}
          onChange={(e) => setCategory(e.target.value)}>
          {(categories.data ?? []).map((c) => <MenuItem key={c.id} value={c.id}>{dictName(c.id, c.title)}</MenuItem>)}
        </TextField>
        {category && (
          <>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Typography variant="body2" sx={{ alignSelf: "center" }}>{tr("contours.required")}</Typography>
              {RULE_SIDES.map((side) => (
                <FormControlLabel key={side} label={tr(`contours.side.${side}`)}
                  control={
                    <Checkbox checked={rule.includes(side)}
                      onChange={(e) => put(`contours/vehicle-categories/${category}`, {
                        sides: e.target.checked ? [...rule, side] : rule.filter((s) => s !== side),
                      })} />
                  } />
              ))}
            </Box>
            {SIDES.map((side) => (
              <Picker key={side} label={tr(`contours.side.${side}`)}
                options={set.contours.filter((c) => c.kind === "vehicle" && c.side === side)}
                value={set.choices.find((c) => c.vehicleCategoryId === category && c.side === side)?.contourId}
                onChange={(contourId) => put(`contours/vehicle-categories/${category}`, { contours: { [side]: contourId } })} />
            ))}
          </>
        )}
      </Box>
      <Box sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{tr("damage.tool")}</Typography>
        {(toolTypes.data ?? []).map((type) => (
          <Picker key={type.id} label={dictName(type.id, type.title)}
            options={set.contours.filter((c) => c.kind === "tool")}
            value={set.choices.find((c) => c.toolTypeId === type.id)?.contourId}
            onChange={(contourId) => put(`contours/tool-types/${type.id}`, { contourId })} />
        ))}
      </Box>
      <Button component={Link} to="/requests" sx={{ justifySelf: "start" }}>{tr("contours.request_new")}</Button>
    </Box>
  );
};

export const ContoursPage = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const set = useQuery({ queryKey: ["contours"], queryFn: () => dataProvider.getResource("contours") });

  return (
    <Box sx={{ p: 2 }}>
      <Title title={tr("contours.title")} />
      {set.data?.contours &&
        (isAppDeveloper(permissions)
          ? <Library set={set.data} reload={set.refetch} />
          : <Company set={set.data} reload={set.refetch} />)}
    </Box>
  );
};
