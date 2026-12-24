import { useCallback, useMemo, useRef, useState } from "react";
import { Title, useDataProvider } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
  FormControlLabel,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Stack,
  Switch,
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
import { fillCoordinates } from "../../utils/geocoder";
import { generalHelp, typeHelp } from "./help";
import { serverText, tr } from "../../i18n";
import { localizeSchemas } from "./localizeSchemas";

const STEPS = [
  tr("ImportPage.shablon"),
  tr("ImportPage.zapovnyty"),
  tr("ImportPage.fail"),
  tr("ImportPage.perevirka"),
  tr("ImportPage.import"),
];

// Компактна смуга кроків: поточний крок підсвічено, решта сірі.
const StepStrip = ({ active }) => (
  <Stack
    direction="row"
    spacing={1}
    flexWrap="wrap"
    useFlexGap
    sx={{ mb: 2 }}
    aria-label={tr("ImportPage.kroky_importu")}
  >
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
  <List
    dense
    disablePadding
    component={ordered ? "ol" : "ul"}
    sx={{ pl: 2, listStyleType: ordered ? "decimal" : "disc" }}
  >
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
    <Typography variant="subtitle2">{tr("ImportPage.iak_tse_pratsiuie")}</Typography>
    <Bullets ordered items={generalHelp.steps} />
    <Typography variant="subtitle2" sx={{ mt: 2 }}>
      {tr("ImportPage.pravyla")}
    </Typography>
    <Bullets items={generalHelp.rules} />
    <Typography variant="subtitle2" sx={{ mt: 2 }}>
      {tr("ImportPage.limity")}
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
      <Typography variant="subtitle2">{tr("ImportPage.kolonky")}</Typography>
      <Bullets
        items={schema.columns.map((column) =>
          tr("ImportPage.pryklad", {
            title: column.title,
            v2: column.required ? tr("ImportPage.obov_iazkova") : "",
            help: column.help,
            example: column.example,
          }),
        )}
      />
      {help?.notes?.length > 0 && (
        <>
          <Typography variant="subtitle2" sx={{ mt: 2 }}>
            {tr("ImportPage.vazhlyvo")}
          </Typography>
          <Bullets items={help.notes} />
        </>
      )}
      {help?.mistakes?.length > 0 && (
        <>
          <Typography variant="subtitle2" sx={{ mt: 2 }}>
            {tr("ImportPage.typovi_pomylky")}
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
    <Typography component="p" variant="h5" color={color}>
      {value}
    </Typography>
  </Paper>
);

// Вкладка одного типу даних: шаблон → файл → перевірка → імпорт.
const ImportTab = ({ schema, limits }) => {
  const queryClient = useQueryClient();
  const dataProvider = useDataProvider();
  const fileInput = useRef(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mode, setMode] = useState("skip");
  const [skipInvalid, setSkipInvalid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [problem, setProblem] = useState("");
  const [loaded, setLoaded] = useState(null); // { name, rows, hash, cellErrors }
  const [preview, setPreview] = useState(null);
  const [done, setDone] = useState(null);

  const step = done ? 5 : preview ? 4 : loaded ? 3 : 1;

  const columnTitle = useCallback(
    (key) => schema.columns.find((column) => column.key === key)?.title ?? "",
    [schema],
  );

  const call = useCallback(
    async (action, source, importMode, onlyValid) => {
      const response = await dataProvider.postJson(`import/${schema.type}/${action}`, {
        mode: importMode,
        skipInvalid: onlyValid,
        // Той самий файл із «оновлювати» — інша дія, ніж із «пропускати»: сервер упізнає повтор за цим ключем.
        fileHash: importMode === "update" ? source.updateHash : source.hash,
        rows: source.rows.map((row) => ({ row: row.row, cells: row.cells })),
      });
      if (response.status === 402) {
        throw new Error(tr("ImportPage.import_nedostupnyi_potribna_oplachena"));
      }
      if (response.status === 403) throw new Error(tr("ImportPage.importuvaty_mozhut_lyshe_zamovnyk"));
      if (!response.ok) throw new Error(response.message || tr("ImportPage.ne_vdalosia_vykonaty_import"));
      return response.data;
    },
    [dataProvider, schema.type],
  );

  const check = useCallback(
    async (source, importMode, onlyValid) => {
      setBusy(true);
      setProblem("");
      setDone(null);
      try {
        setPreview(await call("preview", source, importMode, onlyValid));
      } catch (error) {
        setPreview(null);
        setProblem(error.message);
      } finally {
        setBusy(false);
      }
    },
    [call],
  );

  const downloadTemplate = async () => {
    setProblem("");
    try {
      saveBuffer(await buildTemplate(schema, limits), tr("ImportPage.shablon_xlsx", { type: schema.type }));
    } catch {
      setProblem(tr("ImportPage.ne_vdalosia_stvoryty_shablon"));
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
      const source = {
        name: file.name,
        rows: result.rows,
        cellErrors: result.cellErrors,
        hash: await sha256Hex(buffer),
        updateHash: await sha256Hex(new TextEncoder().encode(`update:${await sha256Hex(buffer)}`)),
        notLocated: [],
      };
      if (schema.type === "locations" && !result.cellErrors.length) {
        // Координати за адресою визначає браузер (не сервер): так менше навантаження на сервер,
        // а ліміти геокодера дотримано в одному місці.
        setProgress(tr("ImportPage.vyznachaiu_koordynaty_za_adresoiu"));
        const located = await fillCoordinates(result.rows, {
          onProgress: (done, total) =>
            setProgress(tr("ImportPage.vyznachaiu_koordynaty_za_adresoiu_2", { done, total })),
        });
        source.rows = located.rows;
        source.notLocated = located.notFound;
        setProgress("");
      }
      setLoaded(source);
      if (result.cellErrors.length) {
        // Формули не віддаємо серверу: файл спершу треба виправити.
        setPreview({
          applied: false,
          created: 0,
          updated: 0,
          skipped: 0,
          errors: result.cellErrors,
          notes: [],
        });
      } else {
        await check(source, mode, skipInvalid);
      }
    } catch (error) {
      setProblem(
        schema.type === "locations" && error instanceof TypeError
          ? tr("ImportPage.ne_vdalosia_vyznachyty_koordynaty")
          : error.message || tr("ImportPage.ne_vdalosia_prochytaty_fail"),
      );
    } finally {
      setProgress("");
      setBusy(false);
    }
  };

  const changeMode = (event) => {
    const next = event.target.value;
    setMode(next);
    if (loaded && !loaded.cellErrors.length) check(loaded, next, skipInvalid);
  };

  const changeSkipInvalid = (event) => {
    const next = event.target.checked;
    setSkipInvalid(next);
    if (loaded && !loaded.cellErrors.length) check(loaded, mode, next);
  };

  const importNow = async () => {
    setBusy(true);
    setProblem("");
    try {
      setDone({ ...(await call("commit", loaded, mode, skipInvalid)), skippedInvalid: skipInvalid });
      // Разом із рядками могли з'явитися нові типи, бренди й моделі: усе показане читаємо знову.
      queryClient.invalidateQueries();
    } catch (error) {
      setProblem(error.message);
    } finally {
      setBusy(false);
    }
  };

  const downloadErrors = async () =>
    saveBuffer(
      await buildErrorReport(schema, preview.errors),
      tr("ImportPage.pomylky_xlsx", { type: schema.type }),
    );

  const errors = preview?.errors ?? [];
  const savable = preview ? preview.created + preview.updated + preview.skipped : 0;
  const canImport =
    Boolean(loaded) &&
    !busy &&
    !done &&
    preview &&
    !loaded.cellErrors.length &&
    (errors.length === 0 ? preview.created + preview.updated > 0 : skipInvalid && savable > 0);

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="h6">{schema.title}</Typography>
        <Tooltip title={tr("ImportPage.instruktsiia_do_tsiiei_vkladky")}>
          <IconButton
            size="small"
            aria-label={tr("ImportPage.instruktsiia", { title: schema.title })}
            onClick={() => setHelpOpen(true)}
          >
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
          {tr("ImportPage.zavantazhyty_shablon")}
        </Button>
        <Button
          variant="contained"
          startIcon={<UploadFileRoundedIcon />}
          onClick={() => fileInput.current?.click()}
          disabled={busy}
        >
          {tr("ImportPage.zavantazhyty_fail")}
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
            label={tr("ImportPage.naiavni_zapysy")}
            value={mode}
            onChange={changeMode}
            sx={{ minWidth: 220 }}
            disabled={busy}
          >
            <MenuItem value="skip">{tr("ImportPage.propuskaty")}</MenuItem>
            <MenuItem value="update">{tr("ImportPage.onovliuvaty")}</MenuItem>
          </TextField>
        )}
        <FormControlLabel
          control={<Switch checked={skipInvalid} onChange={changeSkipInvalid} disabled={busy} />}
          label={tr("ImportPage.importuvaty_lyshe_korektni_riadky")}
        />
        {busy && <CircularProgress size={22} />}
        {progress && <Typography variant="body2">{progress}</Typography>}
      </Stack>

      {problem && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {problem}
        </Alert>
      )}

      {loaded && !done && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {tr("ImportPage.fail_2")} {loaded.name}
          {tr("ImportPage.riadkiv_z_danymy")} {loaded.rows.length}
        </Typography>
      )}

      {preview && !done && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Counter label={tr("ImportPage.bude_stvoreno")} value={preview.created} color="success.main" />
            <Counter label={tr("ImportPage.bude_onovleno")} value={preview.updated} color="info.main" />
            <Counter label={tr("ImportPage.bude_propushcheno")} value={preview.skipped} />
            <Counter
              label={tr("ImportPage.pomylok")}
              value={errors.length}
              color={errors.length ? "error.main" : undefined}
            />
          </Stack>

          {loaded?.notLocated?.length > 0 && (
            <Alert severity="info" data-testid="not-located">
              {tr("ImportPage.koordynaty_ne_znaideno_dlia")}{" "}
              {loaded.notLocated
                .map(
                  (item) =>
                    `${item.row} («${item.address}»${item.reason === "limit" ? tr("ImportPage.perevyshcheno_limit_poshuku") : ""}`,
                )
                .join("), ") + ")"}
              {tr("ImportPage.utochnit_adresu_abo_vpyshit")}
            </Alert>
          )}

          {errors.length > 0 && (
            <>
              <Alert severity="warning">
                {skipInvalid
                  ? tr("ImportPage.riadky_z_pomylkamy_bude", { length: errors.length })
                  : tr("ImportPage.ie_pomylky_tozh_nichoho")}
              </Alert>
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 360 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>{tr("ImportPage.riadok")}</TableCell>
                      <TableCell>{tr("ImportPage.kolonka")}</TableCell>
                      <TableCell>{tr("ImportPage.shcho_ne_tak")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {errors.map((error, index) => (
                      <TableRow key={`${error.row}-${error.column ?? ""}-${index}`}>
                        <TableCell>{error.row}</TableCell>
                        <TableCell>{columnTitle(error.column)}</TableCell>
                        <TableCell>{serverText(error, error.message)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box>
                <Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={downloadErrors}>
                  {tr("ImportPage.zavantazhyty_zvit_pro_pomylky")}
                </Button>
              </Box>
            </>
          )}

          <Box>
            <Button variant="contained" color="success" disabled={!canImport} onClick={importNow}>
              {tr("ImportPage.importuvaty")}
            </Button>
          </Box>
        </Stack>
      )}

      {done && (
        <Alert severity={done.alreadyImported ? "info" : "success"}>
          {done.alreadyImported
            ? tr("ImportPage.tsei_fail_uzhe_importovano", {
                created: done.created,
                updated: done.updated,
                skipped: done.skipped,
              })
            : tr("ImportPage.hotovo_stvoreno_onovleno_propushcheno", {
                created: done.created,
                updated: done.updated,
                skipped: done.skipped,
              })}
        </Alert>
      )}

      {done && !done.alreadyImported && done.errors?.length > 0 && (
        <Stack spacing={1} sx={{ mt: 2 }}>
          <Alert severity="warning">
            {tr("ImportPage.ne_importovano_riadkiv")} {done.errors.length}
            {tr("ImportPage.vypravte_ikh_u_faili")}
          </Alert>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 280 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>{tr("ImportPage.riadok")}</TableCell>
                  <TableCell>{tr("ImportPage.kolonka")}</TableCell>
                  <TableCell>{tr("ImportPage.chomu_propushcheno")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {done.errors.map((error, index) => (
                  <TableRow key={`${error.row}-${error.column ?? ""}-${index}`}>
                    <TableCell>{error.row}</TableCell>
                    <TableCell>{columnTitle(error.column)}</TableCell>
                    <TableCell>{serverText(error, error.message)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box>
            <Button
              variant="outlined"
              startIcon={<DownloadRoundedIcon />}
              onClick={async () =>
                saveBuffer(
                  await buildErrorReport(schema, done.errors),
                  tr("ImportPage.pomylky_xlsx", { type: schema.type }),
                )
              }
            >
              {tr("ImportPage.zavantazhyty_zvit_pro_propushcheni")}
            </Button>
          </Box>
        </Stack>
      )}

      <Dialog open={Boolean(done?.notes?.length)} maxWidth="sm" fullWidth>
        <DialogTitle>{tr("ImportPage.tymchasovi_paroli_pratsivnykiv")}</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            {tr("ImportPage.paroli_pokazuiutsia_lyshe_zaraz")}
          </Alert>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 320 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{tr("ImportPage.lohin")}</TableCell>
                  <TableCell>{tr("ImportPage.parol")}</TableCell>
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
            onClick={async () =>
              saveBuffer(await buildSecretsReport(done.notes), tr("ImportPage.paroli_pratsivnykiv_xlsx"))
            }
            startIcon={<DownloadRoundedIcon />}
          >
            {tr("ImportPage.zavantazhyty_paroli")}
          </Button>
          <Button variant="contained" onClick={() => setDone({ ...done, notes: [] })}>
            {tr("ImportPage.zakryty")}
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
    queryFn: async () => localizeSchemas(await dataProvider.getResource("import/schemas")),
  });

  const limits = useMemo(
    () => ({ maxRows: data?.maxRows ?? 2000, maxFileMegabytes: data?.maxFileMegabytes ?? 5 }),
    [data],
  );

  return (
    <Box sx={{ py: 2 }}>
      <Title title={tr("ImportPage.import")} />
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Tooltip title={tr("ImportPage.iak_pratsiuie_import")}>
          <IconButton
            aria-label={tr("ImportPage.zahalna_instruktsiia_z_importu")}
            onClick={() => setHelpOpen(true)}
          >
            <InfoOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>
      <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} title={generalHelp.title}>
        <GeneralHelp limits={limits} />
      </HelpDrawer>

      {isPending && <CircularProgress size={28} />}
      {error && <Alert severity="error">{tr("ImportPage.ne_vdalosia_zavantazhyty_perelik")}</Alert>}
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
