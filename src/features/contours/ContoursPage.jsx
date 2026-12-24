import { useState } from "react";
import { Title, useDataProvider, useNotify, usePermissions } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { isAppDeveloper } from "../../utils/roles";
import { QueryState } from "../../components/QueryState";
import { MODULES, useModules } from "../modules/useModules";
import { developerCompany } from "../developer/company";
import { dictName, tr } from "../../i18n";
import { prettyTitle } from "../../utils/names";

const SIDES = ["front", "back", "left", "right"];
const RULE_SIDES = [...SIDES, "dashboard"];
const GRID = {
  display: "grid",
  gap: 1.5,
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 420px), 1fr))",
};

// Те, що телефон малює, доки компанія нічого не вибрала (genericToolOutline і
// genericVehicleOutline у застосунку, «Загальний» і «Загальна рамка» в бібліотеці).
const GENERIC = {
  tool: "M 10 12 L 10 6 L 20 6 M 80 6 L 90 6 L 90 12 M 90 48 L 90 54 L 80 54 M 20 54 L 10 54 L 10 48",
  vehicle: "M 6 16 L 6 6 L 16 6 M 84 6 L 94 6 L 94 16 M 94 44 L 94 54 L 84 54 M 16 54 L 6 54 L 6 44",
};

const Preview = ({ path, label, muted }) => (
  <Box
    component="svg"
    viewBox="0 0 100 60"
    role="img"
    aria-label={label ?? tr("contours.preview")}
    sx={{
      width: 84,
      height: 50,
      flexShrink: 0,
      color: muted ? "text.secondary" : "primary.main",
      border: 1,
      borderColor: "divider",
      borderRadius: 1,
      bgcolor: "background.paper",
    }}
  >
    {path && <path d={path} fill="none" stroke="currentColor" strokeWidth="1.4" />}
  </Box>
);

// Рядок «назва — список контурів — мініатюра вибраного».
const Picker = ({ label, kind, value, fallback, options, onChange }) => {
  const chosen = options.find((c) => c.id === value);
  // Доки нічого не вибрано, камера показує силует типу; де такого немає — загальну рамку.
  const standard = options.find((c) => c.id === fallback);
  const standardName = standard
    ? tr("contours.default_named", { name: dictName(standard.id, standard.title).toLowerCase() })
    : tr("contours.default");
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, rowGap: 0.5 }}>
      <Typography
        variant="body2"
        sx={{ flex: "1 1 96px", minWidth: 0, fontWeight: 600, overflowWrap: "anywhere" }}
      >
        {label}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: "0 1 auto" }}>
        <TextField
          select
          size="small"
          sx={{ width: 244, "& .MuiSelect-select": { fontSize: 13 } }}
          value={chosen ? value : ""}
          onChange={(e) => onChange(e.target.value || null)}
          slotProps={{ select: { displayEmpty: true, SelectDisplayProps: { "aria-label": label } } }}
        >
          <MenuItem value="">{standardName}</MenuItem>
          {options.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {dictName(c.id, c.title)}
            </MenuItem>
          ))}
        </TextField>
        <Preview
          path={chosen?.path ?? standard?.path ?? GENERIC[kind]}
          muted={!chosen}
          label={`${label}: ${chosen ? dictName(chosen.id, chosen.title) : standardName}`}
        />
      </Box>
    </Box>
  );
};

const contourTitle = (c) =>
  `${dictName(c.id, c.title)}${c.side !== "any" ? ` · ${tr(`contours.side.${c.side}`)}` : ""}`;

// Усі контури бібліотеки; розробник тут же їх видаляє.
const Gallery = ({ contours, onRemove }) => (
  <Box sx={{ display: "grid", gap: 1, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
    {contours.map((c) => (
      <Card key={c.id}>
        <CardContent sx={{ display: "grid", gap: 0.5, justifyItems: "center", textAlign: "center" }}>
          <Preview path={c.path} label={contourTitle(c)} />
          <Typography variant="body2">{contourTitle(c)}</Typography>
          {onRemove && (
            <Button size="small" color="error" onClick={() => onRemove(c.id)}>
              {tr("contours.remove")}
            </Button>
          )}
        </CardContent>
      </Card>
    ))}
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
        <TextField
          select
          size="small"
          label={tr("contours.kind")}
          value={draft.kind}
          onChange={(e) =>
            setDraft({ ...draft, kind: e.target.value, side: e.target.value === "tool" ? "any" : "front" })
          }
        >
          <MenuItem value="tool">{tr("damage.tool")}</MenuItem>
          <MenuItem value="vehicle">{tr("damage.vehicle")}</MenuItem>
        </TextField>
        {draft.kind === "vehicle" && (
          <TextField
            select
            size="small"
            label={tr("contours.side")}
            value={draft.side}
            onChange={(e) => setDraft({ ...draft, side: e.target.value })}
          >
            {SIDES.map((s) => (
              <MenuItem key={s} value={s}>
                {tr(`contours.side.${s}`)}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          size="small"
          label={tr("contours.name")}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <TextField
          size="small"
          sx={{ minWidth: 300 }}
          label={tr("contours.path")}
          value={draft.path}
          onChange={(e) => setDraft({ ...draft, path: e.target.value })}
          helperText={tr("contours.path_hint")}
        />
        <Preview path={draft.path} />
        <Button variant="contained" onClick={add} disabled={!draft.title.trim() || !draft.path.trim()}>
          {tr("contours.add")}
        </Button>
      </Box>
      <Gallery
        contours={set.contours}
        onRemove={async (id) => {
          try {
            await dataProvider.deleteAction(`contours/${id}`);
            reload();
          } catch (error) {
            notify(error.message, { type: "error" });
          }
        }}
      />
    </Box>
  );
};

const nameOf = (row) => prettyTitle(dictName(row.id, row.title));

// Пошук без урахування регістру й апострофа: «кутова», «Екскаватор», «п'ята» з будь-якою рискою.
const plain = (text) => text.toLocaleLowerCase().replace(/['’ʼ`]/g, "'");

const Nothing = ({ query }) => (
  <Typography variant="body2" color="text.secondary">
    {tr("contours.nothing_found", { query })}
  </Typography>
);

// Компанія вибирає контури й обов'язкові сторони.
const Company = ({ set, reload }) => {
  const { isEnabled, query: modules } = useModules();
  // Доки перемикач невідомий, не лякаємо попередженням.
  const contoursOn = !modules.data || isEnabled(MODULES.cameraContours);
  const [query, setQuery] = useState("");
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const list = (path) => async () => {
    const data = await dataProvider.getResource(path);
    return Array.isArray(data) ? data : [];
  };
  const categories = useQuery({ queryKey: ["vehicle-categories-all"], queryFn: list("vehicle-categories") });
  const toolTypes = useQuery({ queryKey: ["tool-types-all"], queryFn: list("tool-types") });

  const put = async (path, body) => {
    const result = await dataProvider.sendJson("PUT", path, body);
    if (!result.ok) return notify(result.message, { type: "error" });
    reload();
  };

  const requiredSides = (category) =>
    set.rules.find((r) => r.vehicleCategoryId === category.id)?.sides ??
    (category.usageUnit === "None" ? SIDES : RULE_SIDES);

  const needle = plain(query.trim());
  const matching = (rows) => (rows ?? []).filter((row) => plain(nameOf(row)).includes(needle));
  const shownTypes = matching(toolTypes.data);
  const shownCategories = matching(categories.data);

  // Вибране компанією й типове (isDefault) сервер віддає одним списком.
  const pick = (match) => {
    const found = set.choices.filter(match);
    return {
      value: found.find((c) => !c.isDefault)?.contourId,
      fallback: found.find((c) => c.isDefault)?.contourId,
    };
  };

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
      <Alert
        severity="info"
        sx={{
          flexWrap: { xs: "wrap", sm: "nowrap" },
          "& .MuiAlert-message": { flex: 1, minWidth: 0 },
          "& .MuiAlert-action": {
            flexBasis: { xs: "100%", sm: "auto" },
            ml: { sm: "auto" },
            pl: { xs: 3, sm: 2 },
          },
        }}
        // Гостю компанії її запити недоступні.
        action={
          !developerCompany() && (
            <Button
              component={Link}
              to="/requests"
              color="inherit"
              size="small"
              sx={{ whiteSpace: "nowrap" }}
            >
              {tr("requests.title")}
            </Button>
          )
        }
      >
        {tr("contours.hint")}
      </Alert>
      {!contoursOn && (
        <Alert
          severity="warning"
          action={
            <Button component={Link} to="/modules" color="inherit" size="small">
              {tr("ModuleGate.open")}
            </Button>
          }
        >
          {tr("contours.off")}
        </Alert>
      )}

      <TextField
        type="search"
        size="small"
        label={tr("contours.search")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ maxWidth: 420 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Box component="section" sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{tr("damage.tool")}</Typography>
        {needle && toolTypes.data && shownTypes.length === 0 && <Nothing query={query.trim()} />}
        <Box sx={GRID}>
          {shownTypes.map((type) => (
            <Card key={type.id}>
              <CardContent>
                <Picker
                  kind="tool"
                  label={nameOf(type)}
                  options={set.contours.filter((c) => c.kind === "tool")}
                  {...pick((c) => c.toolTypeId === type.id)}
                  onChange={(contourId) => put(`contours/tool-types/${type.id}`, { contourId })}
                />
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>

      <Box component="section" sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{tr("damage.vehicle")}</Typography>
        {needle && categories.data && shownCategories.length === 0 && <Nothing query={query.trim()} />}
        <Box sx={GRID}>
          {shownCategories.map((category) => {
            const name = nameOf(category);
            const rule = requiredSides(category);
            return (
              <Card key={category.id} component="article" aria-label={name}>
                <CardContent sx={{ display: "grid", gap: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {name}
                  </Typography>
                  {SIDES.map((side) => (
                    <Picker
                      key={side}
                      kind="vehicle"
                      label={tr(`contours.side.${side}`)}
                      options={set.contours.filter((c) => c.kind === "vehicle" && c.side === side)}
                      {...pick((c) => c.vehicleCategoryId === category.id && c.side === side)}
                      onChange={(contourId) =>
                        put(`contours/vehicle-categories/${category.id}`, { contours: { [side]: contourId } })
                      }
                    />
                  ))}
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {tr("contours.required")}
                    </Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap" }}>
                      {RULE_SIDES.map((side) => (
                        <FormControlLabel
                          key={side}
                          label={tr(`contours.side.${side}`)}
                          control={
                            <Checkbox
                              size="small"
                              checked={rule.includes(side)}
                              onChange={(e) =>
                                put(`contours/vehicle-categories/${category.id}`, {
                                  sides: e.target.checked ? [...rule, side] : rule.filter((x) => x !== side),
                                })
                              }
                            />
                          }
                        />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      </Box>

      <Box component="section" sx={{ display: "grid", gap: 1.5 }}>
        <Typography variant="h6">{tr("contours.library", { count: set.contours.length })}</Typography>
        <Gallery contours={set.contours} />
      </Box>
    </Box>
  );
};

export const ContoursPage = () => {
  const dataProvider = useDataProvider();
  const { permissions } = usePermissions();
  const set = useQuery({ queryKey: ["contours"], queryFn: () => dataProvider.getResource("contours") });

  return (
    <Box sx={{ py: 2 }}>
      <Title title={tr("contours.title")} />
      <QueryState query={set} />
      {set.data?.contours &&
        (isAppDeveloper(permissions) ? (
          <Library set={set.data} reload={set.refetch} />
        ) : (
          <Company set={set.data} reload={set.refetch} />
        ))}
    </Box>
  );
};
