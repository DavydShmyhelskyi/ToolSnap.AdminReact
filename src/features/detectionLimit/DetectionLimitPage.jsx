import { useMemo, useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { MAX_DAILY_LIMIT, parseLimit } from "./limit";

const SYSTEM_KEY = ["detection-limit", "system"];
const COMPANIES_KEY = ["detection-limit", "companies"];
const LimitInput = ({ label, value, onChange, error }) => (
  <TextField
    label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    size="small"
    inputMode="numeric"
    error={error}
    helperText={error ? `Ціле число від 0 до ${MAX_DAILY_LIMIT}` : " "}
    sx={{ width: 180 }}
  />
);

const CompanyRow = ({ row, onSave, onReset, busy }) => {
  const [text, setText] = useState(row.dailyLimit == null ? "" : String(row.dailyLimit));
  const parsed = parseLimit(text);
  const invalid = text.trim() !== "" && parsed === null;

  return (
    <TableRow>
      <TableCell>{row.name}</TableCell>
      <TableCell>
        <LimitInput label={`Окремий ліміт: ${row.name}`} value={text} onChange={setText} error={invalid} />
      </TableCell>
      <TableCell>{row.effectiveLimit}</TableCell>
      <TableCell>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" size="small" disabled={busy || parsed === null} onClick={() => onSave(row, parsed)}>
            Зберегти
          </Button>
          <Button size="small" disabled={busy || row.dailyLimit == null} onClick={() => onReset(row)}>
            Як системний
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};

// Розділ розробника застосунку: денний ліміт розпізнавань (типовий і окремий для компанії).
// Сервер показує про компанію лише назву й ліміт — жодних інших даних.
export const DetectionLimitPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [systemText, setSystemText] = useState(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const system = useQuery({ queryKey: SYSTEM_KEY, queryFn: () => dataProvider.getResource("system/detection-limit") });
  const companies = useQuery({
    queryKey: COMPANIES_KEY,
    queryFn: () => dataProvider.getResource("system/detection-limit/companies"),
  });

  const shownSystem = systemText ?? (system.data ? String(system.data.dailyLimit) : "");
  const systemParsed = parseLimit(shownSystem);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const list = companies.data ?? [];
    return needle ? list.filter((c) => c.name.toLowerCase().includes(needle)) : list;
  }, [companies.data, search]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: SYSTEM_KEY });
    queryClient.invalidateQueries({ queryKey: COMPANIES_KEY });
  };

  const run = async (action, success) => {
    setBusy(true);
    try {
      const result = await action();
      if (result && result.ok === false) {
        notify(result.status === 403 ? "Змінювати ліміт може лише розробник застосунку." : result.message || "Не вдалося зберегти", {
          type: "error",
        });
        return;
      }
      notify(success, { type: "info" });
      refresh();
    } catch (error) {
      notify(error.message || "Не вдалося зберегти", { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const saveSystem = () =>
    run(() => dataProvider.sendJson("PUT", "system/detection-limit", { dailyLimit: systemParsed }), "Типовий ліміт збережено").then(
      () => setSystemText(null)
    );
  const saveCompany = (row, value) =>
    run(
      () => dataProvider.sendJson("PUT", `system/detection-limit/companies/${row.companyId}`, { dailyLimit: value }),
      `Ліміт для «${row.name}» збережено`
    );
  const resetCompany = (row) =>
    run(
      () => dataProvider.deleteAction(`system/detection-limit/companies/${row.companyId}`),
      `Для «${row.name}» діє типовий ліміт`
    );

  const failed = system.error || companies.error;

  return (
    <Stack spacing={2} sx={{ p: 2, maxWidth: 960 }}>
      <Title title="Ліміт розпізнавань" />
      <Typography variant="h5" component="h1">
        Ліміт розпізнавань
      </Typography>
      <Typography color="text.secondary">
        Скільки розпізнавань фото компанія може зробити за добу (за київським часом). Коли ліміт вичерпано,
        застосунок пропонує обрати інструмент вручну. Окреме значення має перевагу над типовим.
      </Typography>

      {failed && (
        <Alert severity="error" role="alert">
          Не вдалося завантажити ліміти. Оновіть сторінку.
        </Alert>
      )}

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" component="h2" gutterBottom>
            Типовий ліміт для всіх компаній
          </Typography>
          {system.isPending ? (
            <CircularProgress size={24} aria-label="Завантаження" />
          ) : (
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <LimitInput
                label="Розпізнавань на добу"
                value={shownSystem}
                onChange={setSystemText}
                error={shownSystem !== "" && systemParsed === null}
              />
              <Button variant="contained" disabled={busy || systemParsed === null} onClick={saveSystem} sx={{ mt: 0.5 }}>
                Зберегти
              </Button>
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" component="h2" gutterBottom>
            Окремі значення для компаній
          </Typography>
          <TextField
            label="Пошук компанії за назвою"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size="small"
            sx={{ mb: 2, width: 320, maxWidth: "100%" }}
          />
          {companies.isPending ? (
            <CircularProgress size={24} aria-label="Завантаження" />
          ) : filtered.length === 0 ? (
            <Typography color="text.secondary">Компаній не знайдено.</Typography>
          ) : (
            <Table size="small" aria-label="Ліміти компаній">
              <TableHead>
                <TableRow>
                  <TableCell>Компанія</TableCell>
                  <TableCell>Окремий ліміт</TableCell>
                  <TableCell>Діє зараз</TableCell>
                  <TableCell>Дії</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((row) => (
                  <CompanyRow
                    key={`${row.companyId}:${row.dailyLimit ?? ""}`}
                    row={row}
                    onSave={saveCompany}
                    onReset={resetCompany}
                    busy={busy}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
};
