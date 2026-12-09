import { useCallback, useMemo, useRef, useState } from "react";
import { Title, useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import {
  buildErrorReport,
  buildSecretsReport,
  buildTemplate,
  checkFile,
  readWorkbook,
  saveBuffer,
  sha256Hex,
} from "./excel";
import { generalHelp, typeHelp } from "./help";

const STEPS = ["Шаблон", "Заповнити", "Файл", "Перевірка", "Імпорт"];

// Компактна смуга кроків: поточний крок підсвічено, решта сірі.
const StepStrip = ({ active }) => (
  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }} aria-label="Кроки імпорту">
    {STEPS.map((label, index) => (
      <Chip
        key={label}
        size="small"
        label={`${index + 1}. ${label}`}
        color={index + 1 === active ? "primary" : "default"}
        variant={index + 1 <= active ? "filled" : "outlined"}
      />
    ))}
  </Stack>
);

const HelpDrawer = ({ open, onClose, children, title }) => (
  <Drawer anchor="right" open={open} onClose={onClose}>
    <Box sx={{ width: { xs: 320, sm: 440 }, p: 3 }} role="complementary" aria-label={title}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {children}
    </Box>
  </Drawer>
);

const Bullets = ({ items, ordered = false }) => (
  <List dense disablePadding component={ordered ? "ol" : "ul"} sx={{ pl: 2, listStyleType: ordered ? "decimal" : "disc" }}>
    {items.map((item) => (
      <ListItem key={item} disableGutters sx={{ display: "list-item", py: 0.25 }}>
        <ListItemText primary={item} />
      </ListItem>
    ))}
  </List>
);

const GeneralHelp = ({ limits }) => (
  <>
    <Typography variant="body2" sx={{ mb: 2 }}>
      {generalHelp.intro}
    </Typography>
    <Typography variant="subtitle2">Як це працює</Typography>
    <Bullets ordered items={generalHelp.steps} />
    <Typography variant="subtitle2" sx={{ mt: 2 }}>
      Правила
    </Typography>
    <Bullets items={generalHelp.rules} />
    <Typography variant="subtitle2" sx={{ mt: 2 }}>
      Ліміти
    </Typography>
    <Bullets items={generalHelp.limits(limits.maxRows, limits.maxFileMegabytes)} />
    <Alert severity="info" sx={{ mt: 2 }}>
      {generalHelp.notImported}
    </Alert>
  </>
);

const TypeHelp = ({ schema }) => {
  const help = typeHelp[schema.type];
  return (
    <>
      <Typography variant="body2" sx={{ mb: 2 }}>
        {help?.purpose}
      </Typography>
      <Typography variant="subtitle2">Колонки</Typography>
      <Bullets
        items={schema.columns.map(
          (column) => `${column.title}${column.required ? " (обов'язкова)" : ""}: ${column.help} Приклад: ${column.example}.`
        )}
      />
      {help?.notes?.length > 0 && (
        <>
          <Typography variant="subtitle2" sx={{ mt: 2 }}>
            Важливо
          </Typography>
          <Bullets items={help.notes} />
        </>
      )}
      {help?.mistakes?.length > 0 && (
        <>
          <Typography variant="subtitle2" sx={{ mt: 2 }}>
            Типові помилки
          </Typography>
          <Bullets items={help.mistakes} />
        </>
      )}
    </>
  );
};

const Counter = ({ label, value, color }) => (
  <Paper variant="outlined" sx={{ p: 1.5, minWidth: 130 }}>
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="h5" color={color}>
      {value}
    </Typography>
  </Paper>
);

// Вкладка одного типу даних: шаблон → файл → перевірка → імпорт.
const ImportTab = ({ schema, limits }) => {
  const dataProvider = useDataProvider();
  const fileInput = useRef(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mode, setMode] = useState("skip");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [loaded, setLoaded] = useState(null); // { name, rows, hash, cellErrors }
  const [preview, setPreview] = useState(null);
  const [done, setDone] = useState(null);

  const step = done ? 5 : preview ? 4 : loaded ? 3 : 1;

  const columnTitle = useCallback(
    (key) => schema.columns.find((column) => column.key === key)?.title ?? "",
    [schema]
  );

  const call = useCallback(
    async (action, source, importMode) => {
      const response = await dataProvider.postJson(`import/${schema.type}/${action}`, {
        mode: importMode,
        fileHash: source.hash,
        rows: source.rows.map((row) => ({ row: row.row, cells: row.cells })),
      });
      if (response.status === 402) {
        throw new Error("Імпорт недоступний: потрібна оплачена підписка.");
      }
      if (response.status === 403) throw new Error("Імпортувати можуть лише замовник і адміністратор.");
      if (!response.ok) throw new Error(response.message || "Не вдалося виконати імпорт.");
      return response.data;
    },
    [dataProvider, schema.type]
  );

  const check = useCallback(
    async (source, importMode) => {
      setBusy(true);
      setProblem("");
      setDone(null);
      try {
        setPreview(await call("preview", source, importMode));
      } catch (error) {
        setPreview(null);
        setProblem(error.message);
      } finally {
        setBusy(false);
      }
    },
    [call]
  );

  const downloadTemplate = async () => {
    setProblem("");
    try {
      saveBuffer(await buildTemplate(schema, limits), `шаблон-${schema.type}.xlsx`);
    } catch {
      setProblem("Не вдалося створити шаблон.");
    }
  };

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setProblem("");
    setPreview(null);
    setDone(null);
    setLoaded(null);
    try {
      const refusal = await checkFile(file, limits);
      if (refusal) {
        setProblem(refusal);
        return;
      }
      const buffer = await file.arrayBuffer();
      const result = await readWorkbook(buffer, schema, limits);
      if (result.problem) {
        setProblem(result.problem);
        return;
      }
      const source = { name: file.name, rows: result.rows, cellErrors: result.cellErrors, hash: await sha256Hex(buffer) };
      setLoaded(source);
      if (result.cellErrors.length) {
        // Формули не віддаємо серверу: файл спершу треба виправити.
        setPreview({ applied: false, created: 0, updated: 0, skipped: 0, errors: result.cellErrors, notes: [] });
      } else {
        await check(source, mode);
      }
    } catch (error) {
      setProblem(error.message || "Не вдалося прочитати файл.");
    } finally {
      setBusy(false);
    }
  };

  const changeMode = (event) => {
    const next = event.target.value;
    setMode(next);
    if (loaded && !loaded.cellErrors.length) check(loaded, next);
  };

  const importNow = async () => {
    setBusy(true);
    setProblem("");
    try {
      setDone(await call("commit", loaded, mode));
    } catch (error) {
      setProblem(error.message);
    } finally {
      setBusy(false);
    }
  };

  const downloadErrors = async () =>
    saveBuffer(await buildErrorReport(schema, preview.errors), `помилки-${schema.type}.xlsx`);

  const errors = preview?.errors ?? [];
  const canImport = Boolean(loaded) && !busy && !done && preview && errors.length === 0 && preview.created + preview.updated > 0;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="h6">{schema.title}</Typography>
        <Tooltip title="Інструкція до цієї вкладки">
          <IconButton size="small" aria-label={`Інструкція: ${schema.title}`} onClick={() => setHelpOpen(true)}>
            <InfoOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
      <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} title={schema.title}>
        <TypeHelp schema={schema} />
      </HelpDrawer>

      <StepStrip active={step} />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
        <Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={downloadTemplate}>
          Завантажити шаблон
        </Button>
        <Button
          variant="contained"
          startIcon={<UploadFileRoundedIcon />}
          onClick={() => fileInput.current?.click()}
          disabled={busy}
        >
          Завантажити файл
        </Button>
        <input
          ref={fileInput}
          type="file"
          hidden
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          data-testid="import-file"
          onChange={onFile}
        />
        {schema.canUpdate && (
          <TextField
            select
            size="small"
            label="Наявні записи"
            value={mode}
            onChange={changeMode}
            sx={{ minWidth: 220 }}
            disabled={busy}
          >
            <MenuItem value="skip">Пропускати</MenuItem>
            <MenuItem value="update">Оновлювати</MenuItem>
          </TextField>
        )}
        {busy && <CircularProgress size={22} />}
      </Stack>

      {problem && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {problem}
        </Alert>
      )}

      {loaded && !done && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Файл: {loaded.name}, рядків з даними: {loaded.rows.length}
        </Typography>
      )}

      {preview && !done && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Counter label="Буде створено" value={preview.created} color="success.main" />
            <Counter label="Буде оновлено" value={preview.updated} color="info.main" />
            <Counter label="Буде пропущено" value={preview.skipped} />
            <Counter label="Помилок" value={errors.length} color={errors.length ? "error.main" : undefined} />
          </Stack>

          {errors.length > 0 && (
            <>
              <Alert severity="warning">
                Є помилки, тож нічого не імпортується (усе або нічого). Виправте файл і завантажте його знову.
              </Alert>
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 360 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Рядок</TableCell>
                      <TableCell>Колонка</TableCell>
                      <TableCell>Що не так</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {errors.map((error, index) => (
                      <TableRow key={`${error.row}-${error.column ?? ""}-${index}`}>
                        <TableCell>{error.row}</TableCell>
                        <TableCell>{columnTitle(error.column)}</TableCell>
                        <TableCell>{error.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box>
                <Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={downloadErrors}>
                  Завантажити звіт про помилки
                </Button>
              </Box>
            </>
          )}

          <Box>
            <Button variant="contained" color="success" disabled={!canImport} onClick={importNow}>
              Імпортувати
            </Button>
          </Box>
        </Stack>
      )}

      {done && (
        <Alert severity={done.alreadyImported ? "info" : "success"}>
          {done.alreadyImported
            ? `Цей файл уже імпортовано раніше (створено ${done.created}, оновлено ${done.updated}, пропущено ${done.skipped}). Нічого не змінено.`
            : `Готово: створено ${done.created}, оновлено ${done.updated}, пропущено ${done.skipped}.`}
        </Alert>
      )}

      <Dialog open={Boolean(done?.notes?.length)} maxWidth="sm" fullWidth>
        <DialogTitle>Тимчасові паролі працівників</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Паролі показуються лише зараз і більше ніде не зберігаються. Завантажте файл і передайте їх працівникам.
          </Alert>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 320 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Логін</TableCell>
                  <TableCell>Пароль</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(done?.notes ?? []).map((note) => (
                  <TableRow key={note.key}>
                    <TableCell>{note.key}</TableCell>
                    <TableCell sx={{ fontFamily: "monospace" }}>{note.secret}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={async () => saveBuffer(await buildSecretsReport(done.notes), "паролі-працівників.xlsx")}
            startIcon={<DownloadRoundedIcon />}
          >
            Завантажити паролі
          </Button>
          <Button variant="contained" onClick={() => setDone({ ...done, notes: [] })}>
            Закрити
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export const ImportPage = () => {
  const dataProvider = useDataProvider();
  const [tab, setTab] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);

  const { data, isPending, error } = useQuery({
    queryKey: ["import-schemas"],
    queryFn: () => dataProvider.getResource("import/schemas"),
  });

  const limits = useMemo(
    () => ({ maxRows: data?.maxRows ?? 2000, maxFileMegabytes: data?.maxFileMegabytes ?? 5 }),
    [data]
  );

  return (
    <Box sx={{ p: 2 }}>
      <Title title="Імпорт" />
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Typography variant="h5">Імпорт</Typography>
        <Tooltip title="Як працює імпорт">
          <IconButton aria-label="Загальна інструкція з імпорту" onClick={() => setHelpOpen(true)}>
            <InfoOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>
      <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} title={generalHelp.title}>
        <GeneralHelp limits={limits} />
      </HelpDrawer>

      {isPending && <CircularProgress size={28} />}
      {error && <Alert severity="error">Не вдалося завантажити перелік типів імпорту.</Alert>}
      {data && (
        <>
          <Tabs
            value={tab}
            onChange={(_, value) => setTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 2 }}
          >
            {data.types.map((type) => (
              <Tab key={type.type} label={type.title} />
            ))}
          </Tabs>
          <Divider sx={{ mb: 2 }} />
          <ImportTab key={data.types[tab].type} schema={data.types[tab]} limits={limits} />
        </>
      )}
    </Box>
  );
};
