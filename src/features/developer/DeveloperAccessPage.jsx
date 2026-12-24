import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Collapse,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { accessTree } from "../../admin/layout/menuTree";
import { tr } from "../../i18n";
import { QueryState } from "../../components/QueryState";
import { HiddenLabel } from "../../components/ColumnLabel";
import { formatMoment as moment } from "../../utils/datetime";

const HOURS = [1, 8, 24, 72, 168, 720];

// Рядок дозволу: назва пункту меню, пояснення, рівень — перегляд або редагування.
const AccessRow = ({ row, level, onToggle, onLevel }) => {
  const name = tr(row.label);
  const details = tr(`devaccess.item.${row.key}`);
  const hint = [...(details !== name ? [details] : []), ...row.also.map((label) => tr(label))].join(" · ");
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center", minHeight: 42 }}>
      <FormControlLabel
        sx={{ flex: 1, minWidth: 0, mr: 0 }}
        label={
          <>
            <Typography component="span" sx={{ display: "block", lineHeight: 1.3 }}>
              {name}
            </Typography>
            {hint && (
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", lineHeight: 1.3 }}
              >
                {hint}
              </Typography>
            )}
          </>
        }
        control={<Checkbox checked={Boolean(level)} onChange={(e) => onToggle([row], e.target.checked)} />}
      />
      {row.sensitive && <Chip size="small" color="warning" label={tr("devaccess.sensitive")} />}
      {level && (
        <TextField
          select
          size="small"
          value={level}
          slotProps={{ htmlInput: { "aria-label": name } }}
          onChange={(e) => onLevel(row.key, e.target.value)}
        >
          {row.canView && <MenuItem value="view">{tr("devaccess.view")}</MenuItem>}
          {row.canEdit && <MenuItem value="edit">{tr("devaccess.edit")}</MenuItem>}
        </TextField>
      )}
    </Box>
  );
};

// Дерево, таке саме як меню (admin/layout/menuTree.js): галочка на гілці вибирає всі її пункти.
const AccessTree = ({ sections, chosen, onToggle, onLevel }) => {
  const [closed, setClosed] = useState(() => new Set());
  const flip = (key) =>
    setClosed((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <Box sx={{ maxWidth: 760 }}>
      {accessTree(sections).map((node) => {
        // Стрілка займає колонку і в пунктів без гілки: галочки всіх рядків верхнього рівня стоять рівно.
        if (!node.children)
          return (
            <Box key={node.key} sx={{ pl: 5 }}>
              <AccessRow row={node} level={chosen[node.key]} onToggle={onToggle} onLevel={onLevel} />
            </Box>
          );
        const count = node.children.filter((row) => chosen[row.key]).length;
        const open = !closed.has(node.key);
        const name = tr(node.label);
        return (
          <Box key={node.key} role="group" aria-label={name}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton
                size="small"
                aria-expanded={open}
                onClick={() => flip(node.key)}
                aria-label={tr(open ? "menu.collapse_branch" : "menu.expand_branch", { name })}
                sx={{ width: 40 }}
              >
                <ChevronRightRoundedIcon
                  fontSize="small"
                  sx={{ transform: open ? "rotate(90deg)" : "none", transition: "transform 180ms ease" }}
                />
              </IconButton>
              <FormControlLabel
                label={<strong>{name}</strong>}
                control={
                  <Checkbox
                    checked={count === node.children.length}
                    indeterminate={count > 0 && count < node.children.length}
                    onChange={(e) => onToggle(node.children, e.target.checked)}
                  />
                }
              />
              <Typography variant="body2" color="text.secondary">
                {count} / {node.children.length}
              </Typography>
            </Box>
            <Collapse in={open} unmountOnExit>
              <Box sx={{ pl: 9 }}>
                {node.children.map((row) => (
                  <AccessRow
                    key={row.key}
                    row={row}
                    level={chosen[row.key]}
                    onToggle={onToggle}
                    onLevel={onLevel}
                  />
                ))}
              </Box>
            </Collapse>
          </Box>
        );
      })}
    </Box>
  );
};

export const DeveloperAccessPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const tree = useQuery({
    queryKey: ["developer-tree"],
    queryFn: () => dataProvider.getResource("developer-access/tree"),
  });
  const access = useQuery({
    queryKey: ["developer-access"],
    queryFn: () => dataProvider.getResource("developer-access"),
  });
  const [chosen, setChosen] = useState({});
  const [hours, setHours] = useState(24);
  const [code, setCode] = useState(null);

  const sections = tree.data ?? [];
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
    try {
      await dataProvider.deleteAction(`developer-access/${id}`);
    } catch (error) {
      notify(error.message, { type: "error" });
    }
    access.refetch();
  };

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("devaccess.title")} />
      <Card>
        <CardContent sx={{ display: "grid", gap: 1 }}>
          <QueryState query={tree} />
          <AccessTree
            sections={sections}
            chosen={chosen}
            onToggle={toggle}
            onLevel={(key, level) => setChosen((c) => ({ ...c, [key]: level }))}
          />
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", mt: 1 }}>
            <TextField
              select
              size="small"
              label={tr("devaccess.duration")}
              value={hours}
              sx={{ minWidth: 180 }}
              onChange={(e) => setHours(Number(e.target.value))}
            >
              {HOURS.map((h) => (
                <MenuItem key={h} value={h}>
                  {tr("devaccess.hours", { count: h })}
                </MenuItem>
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
      <QueryState query={access} />
      {access.data?.grants?.length === 0 && (
        <Typography color="text.secondary">{tr("devaccess.no_grants")}</Typography>
      )}
      {access.data?.grants?.length > 0 && (
        <TableContainer component={Paper}>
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
                      <Button color="error" size="small" onClick={() => revoke(g.id)}>
                        {tr("devaccess.revoke")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Typography variant="h6">{tr("devaccess.journal")}</Typography>
      {access.data?.journal?.length === 0 && (
        <Typography color="text.secondary">{tr("devaccess.no_journal")}</Typography>
      )}
      {access.data?.journal?.length > 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableBody>
              {(access.data?.journal ?? []).map((a, index) => (
                <TableRow key={index}>
                  <TableCell>{moment(a.at)}</TableCell>
                  <TableCell>{a.developerName ?? "—"}</TableCell>
                  <TableCell>
                    {a.method === "enter"
                      ? tr("devaccess.entered")
                      : `${tr("devaccess.changed_by_developer")}: ${a.method} ${a.path}`}
                  </TableCell>
                  <TableCell>{a.status >= 400 ? tr("devaccess.refused") : ""}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
