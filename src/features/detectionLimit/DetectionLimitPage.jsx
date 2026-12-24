import { useMemo, useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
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
import { tr } from "../../i18n";

const SYSTEM_KEY = ["detection-limit", "system"];
const COMPANIES_KEY = ["detection-limit", "companies"];
// hideLabel: у таблиці підпис уже є в заголовку стовпця, а довгий обрізався б.
const LimitInput = ({ label, value, onChange, error, hideLabel }) => (
  <TextField
    label={hideLabel ? undefined : label}
    slotProps={hideLabel ? { htmlInput: { "aria-label": label } } : undefined}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    size="small"
    inputMode="numeric"
    error={error}
    helperText={error ? tr("DetectionLimitPage.tsile_chyslo_vid_0", { MAX_DAILY_LIMIT }) : " "}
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
        <LimitInput
          hideLabel
          label={tr("DetectionLimitPage.okremyi_limit", { name: row.name })}
          value={text}
          onChange={setText}
          error={invalid}
        />
      </TableCell>
      <TableCell>{row.effectiveLimit}</TableCell>
      <TableCell>
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            size="small"
            disabled={busy || parsed === null}
            onClick={() => onSave(row, parsed)}
          >
            {tr("DetectionLimitPage.zberehty")}
          </Button>
          <Button size="small" disabled={busy || row.dailyLimit == null} onClick={() => onReset(row)}>
            {tr("DetectionLimitPage.iak_systemnyi")}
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

  const system = useQuery({
    queryKey: SYSTEM_KEY,
    queryFn: () => dataProvider.getResource("system/detection-limit"),
  });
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
        notify(
          result.status === 403
            ? tr("DetectionLimitPage.zminiuvaty_limit_mozhe_lyshe")
            : result.message || tr("DetectionLimitPage.ne_vdalosia_zberehty"),
          {
            type: "error",
          },
        );
        return;
      }
      notify(success, { type: "info" });
      refresh();
      return true;
    } catch (error) {
      notify(error.message || tr("DetectionLimitPage.ne_vdalosia_zberehty"), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const saveSystem = () =>
    run(
      () => dataProvider.sendJson("PUT", "system/detection-limit", { dailyLimit: systemParsed }),
      tr("DetectionLimitPage.typovyi_limit_zberezheno"),
    ).then(
      // Відмова: введене число лишається в полі.
      (saved) => saved && setSystemText(null),
    );
  const saveCompany = (row, value) =>
    run(
      () =>
        dataProvider.sendJson("PUT", `system/detection-limit/companies/${row.companyId}`, {
          dailyLimit: value,
        }),
      tr("DetectionLimitPage.limit_dlia_zberezheno", { name: row.name }),
    );
  const resetCompany = (row) =>
    run(
      () => dataProvider.deleteAction(`system/detection-limit/companies/${row.companyId}`),
      tr("DetectionLimitPage.dlia_diie_typovyi_limit", { name: row.name }),
    );

  const failed = system.error || companies.error;

  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Title title={tr("DetectionLimitPage.limit_rozpiznavan")} />
      <Typography color="text.secondary">
        {tr("DetectionLimitPage.skilky_rozpiznavan_foto_kompaniia")}
      </Typography>

      {failed && (
        <Alert severity="error" role="alert">
          {tr("DetectionLimitPage.ne_vdalosia_zavantazhyty_limity")}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 2,
          alignItems: "start",
          gridTemplateColumns: { xs: "1fr", xl: "380px 1fr" },
        }}
      >
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              {tr("DetectionLimitPage.typovyi_limit_dlia_vsikh")}
            </Typography>
            {system.isPending ? (
              <CircularProgress size={24} aria-label={tr("DetectionLimitPage.zavantazhennia")} />
            ) : (
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <LimitInput
                  label={tr("DetectionLimitPage.rozpiznavan_na_dobu")}
                  value={shownSystem}
                  onChange={setSystemText}
                  error={shownSystem !== "" && systemParsed === null}
                />
                <Button
                  variant="contained"
                  disabled={busy || systemParsed === null}
                  onClick={saveSystem}
                  sx={{ mt: 0.5 }}
                >
                  {tr("DetectionLimitPage.zberehty")}
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              {tr("DetectionLimitPage.okremi_znachennia_dlia_kompanii")}
            </Typography>
            <TextField
              label={tr("DetectionLimitPage.poshuk_kompanii_za_nazvoiu")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ mb: 2, width: 320, maxWidth: "100%" }}
            />
            {companies.isPending ? (
              <CircularProgress size={24} aria-label={tr("DetectionLimitPage.zavantazhennia")} />
            ) : filtered.length === 0 ? (
              <Typography color="text.secondary">{tr("DetectionLimitPage.kompanii_ne_znaideno")}</Typography>
            ) : (
              <Table size="small" aria-label={tr("DetectionLimitPage.limity_kompanii")}>
                <TableHead>
                  <TableRow>
                    <TableCell>{tr("DetectionLimitPage.kompaniia")}</TableCell>
                    <TableCell>{tr("DetectionLimitPage.okremyi_limit_2")}</TableCell>
                    <TableCell>{tr("DetectionLimitPage.diie_zaraz")}</TableCell>
                    <TableCell>{tr("DetectionLimitPage.dii")}</TableCell>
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
      </Box>
    </Stack>
  );
};
