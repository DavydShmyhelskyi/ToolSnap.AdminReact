import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, FormControlLabel, MenuItem, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { dateLocale, tr } from "../../i18n";
import { HiddenLabel } from "../../components/ColumnLabel";

const HOURS = [1, 8, 24, 72, 168, 720];
const moment = (value) => (value ? new Date(value).toLocaleString(dateLocale()) : "—");

// Дерево, таке саме як меню: галочка на папці вибирає всі пункти, рівень — перегляд або редагування.
export const DeveloperAccessPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const tree = useQuery({ queryKey: ["developer-tree"], queryFn: () => dataProvider.getResource("developer-access/tree") });
  const access = useQuery({ queryKey: ["developer-access"], queryFn: () => dataProvider.getResource("developer-access") });
  const [chosen, setChosen] = useState({});
  const [hours, setHours] = useState(24);
  const [code, setCode] = useState(null);

  const sections = tree.data ?? [];
  const groups = [...new Set(sections.map((s) => s.group))];
  const initial = (section) => (section.canView ? "view" : "edit");

  const toggle = (items, checked) =>
    setChosen((current) => {
      const next = { ...current };
      for (const s of items) {
        if (checked) next[s.key] = next[s.key] ?? initial(s);
        else delete next[s.key];
      }
      return next;
    });

  const create = async () => {
    const result = await dataProvider.sendJson("POST", "developer-access", {
      permissions: chosen,
      durationHours: hours,
    });
    if (!result.ok) return notify(result.message, { type: "error" });
    setCode(result.data);
    setChosen({});
    access.refetch();
  };

  const revoke = async (id) => {
    await dataProvider.deleteAction(`developer-access/${id}`);
    access.refetch();
  };

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("devaccess.title")} />
      <Card>
        <CardContent sx={{ display: "grid", gap: 1 }}>
          {/* Папки меню стовпчиками, щоб широкий екран не був порожнім. */}
          <Box sx={{ display: "grid", gap: 2, alignItems: "start",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 440px), 1fr))" }}>
          {groups.map((group) => {
            const items = sections.filter((s) => s.group === group);
            const count = items.filter((s) => chosen[s.key]).length;
            return (
              <Box key={group}>
                <FormControlLabel
                  label={<strong>{tr(`devaccess.group.${group}`)}</strong>}
                  control={
                    <Checkbox
                      checked={count === items.length}
                      indeterminate={count > 0 && count < items.length}
                      onChange={(e) => toggle(items, e.target.checked)}
                    />
                  }
                />
                <Box sx={{ pl: 4, display: "grid" }}>
                  {items.map((s) => (
                    <Box key={s.key} sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                      <FormControlLabel
                        sx={{ flex: 1, minWidth: 0 }}
                        label={tr(`devaccess.item.${s.key}`)}
                        control={
                          <Checkbox checked={Boolean(chosen[s.key])} onChange={(e) => toggle([s], e.target.checked)} />
                        }
                      />
                      {s.sensitive && <Chip size="small" color="warning" label={tr("devaccess.sensitive")} />}
                      {chosen[s.key] && (
                        <TextField
                          select
                          size="small"
                          value={chosen[s.key]}
                          slotProps={{ htmlInput: { "aria-label": tr(`devaccess.item.${s.key}`) } }}
                          onChange={(e) => setChosen((c) => ({ ...c, [s.key]: e.target.value }))}
                        >
                          {s.canView && <MenuItem value="view">{tr("devaccess.view")}</MenuItem>}
                          {s.canEdit && <MenuItem value="edit">{tr("devaccess.edit")}</MenuItem>}
                        </TextField>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
          </Box>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", mt: 1 }}>
            <TextField select size="small" label={tr("devaccess.duration")} value={hours} sx={{ minWidth: 180 }}
              onChange={(e) => setHours(Number(e.target.value))}>
              {HOURS.map((h) => (
                <MenuItem key={h} value={h}>{tr("devaccess.hours", { count: h })}</MenuItem>
              ))}
            </TextField>
            <Button variant="contained" onClick={create} disabled={Object.keys(chosen).length === 0}>
              {tr("devaccess.create")}
            </Button>
          </Box>
          {code && (
            <Alert severity="success">
              {tr("devaccess.code_once", { until: moment(code.codeExpiresAt) })} <strong>{code.code}</strong>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Typography variant="h6">{tr("devaccess.grants")}</Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{tr("devaccess.state")}</TableCell>
            <TableCell>{tr("devaccess.developer")}</TableCell>
            <TableCell>{tr("devaccess.items")}</TableCell>
            <TableCell>{tr("devaccess.until")}</TableCell>
            <TableCell>
              <HiddenLabel id="actions" />
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(access.data?.grants ?? []).map((g) => (
            <TableRow key={g.id}>
              <TableCell>{tr(`devaccess.state.${g.state}`)}</TableCell>
              <TableCell>{g.developerName ?? "—"}</TableCell>
              <TableCell>
                {Object.entries(g.permissions)
                  .map(([key, level]) => `${tr(`devaccess.item.${key}`)} (${tr(`devaccess.${level}`)})`)
                  .join(", ")}
              </TableCell>
              <TableCell>{moment(g.expiresAt)}</TableCell>
              <TableCell>
                {(g.state === "active" || g.state === "waiting") && (
                  <Button color="error" size="small" onClick={() => revoke(g.id)}>{tr("devaccess.revoke")}</Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Typography variant="h6">{tr("devaccess.journal")}</Typography>
      <Table size="small">
        <TableBody>
          {(access.data?.journal ?? []).map((a, index) => (
            <TableRow key={index}>
              <TableCell>{moment(a.at)}</TableCell>
              <TableCell>{a.developerName ?? "—"}</TableCell>
              <TableCell>
                {a.method === "enter" ? tr("devaccess.entered") : `${tr("devaccess.changed_by_developer")}: ${a.method} ${a.path}`}
              </TableCell>
              <TableCell>{a.status >= 400 ? tr("devaccess.refused") : ""}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};
