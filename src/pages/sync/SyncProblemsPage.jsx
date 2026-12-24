import { useState } from "react";
import { useDataProvider, useNotify, Title } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { formatMoment } from "../../utils/datetime";
import { serverText, tr } from "../../i18n";
import { actionLabel } from "./actionLabel";
import { HiddenLabel } from "../../components/ColumnLabel";
import { EmptyState } from "../../components/EmptyState";
import { QueryState } from "../../components/QueryState";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";

const PROBLEMS_KEY = ["sync-problems"];

// Дії, які телефон не зміг провести: відхилені сервером (наприклад, двоє взяли
// один інструмент) і ті, що надійшли з вимкненого пристрою й чекають перегляду.
export const SyncProblemsPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(null);

  const query = useQuery({
    queryKey: PROBLEMS_KEY,
    queryFn: () => dataProvider.getResource("sync/problems"),
  });
  const { data = [], isPending, error } = query;

  const resolve = async (problem) => {
    setBusy(problem.id);
    try {
      await dataProvider.patchAction(`sync/problems/${problem.id}/resolve`);
      await queryClient.invalidateQueries({ queryKey: PROBLEMS_KEY });
    } catch (e) {
      notify(e.message, { type: "error" });
    } finally {
      setBusy(null);
    }
  };

  const openFile = async (problem) => {
    try {
      const blob = await dataProvider.getBlob(`sync/problems/${problem.id}/file`);
      window.open(URL.createObjectURL(blob), "_blank");
    } catch (e) {
      notify(e.message, { type: "error" });
    }
  };

  return (
    <Box sx={{ py: 2 }}>
      <Title title={tr("SyncProblemsPage.dii_z_telefoniv")} />
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {tr("SyncProblemsPage.telefon_nadsylaie_dii_zrobleni")}
      </Typography>

      <QueryState query={query} />
      {!isPending && !error && data.length === 0 && (
        <EmptyState
          icon={TaskAltRoundedIcon}
          title={tr("SyncProblemsPage.usi_dii_proishly")}
          hint={tr("empty.sync")}
        />
      )}

      {data.length > 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{tr("SyncProblemsPage.pratsivnyk")}</TableCell>
                <TableCell>{tr("SyncProblemsPage.diia")}</TableCell>
                <TableCell>{tr("SyncProblemsPage.chomu_ne_proishla")}</TableCell>
                <TableCell>{tr("SyncProblemsPage.zrobleno_na_telefoni")}</TableCell>
                <TableCell>{tr("SyncProblemsPage.otrymano_serverom")}</TableCell>
                <TableCell>
                  <HiddenLabel id="actions" />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((problem) => (
                <TableRow key={problem.id}>
                  <TableCell>{problem.userName ?? "—"}</TableCell>
                  <TableCell>
                    {actionLabel(problem)}
                    {problem.status === "review" && (
                      <Chip size="small" label={tr("SyncProblemsPage.vymknenyi_prystrii")} sx={{ ml: 1 }} />
                    )}
                  </TableCell>
                  <TableCell>{serverText(problem, problem.error) ?? "—"}</TableCell>
                  <TableCell>{formatMoment(problem.occurredAt)}</TableCell>
                  <TableCell>{formatMoment(problem.receivedAt)}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      {problem.hasFile && (
                        <Button size="small" onClick={() => openFile(problem)}>
                          {tr("SyncProblemsPage.foto")}
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={busy === problem.id}
                        onClick={() => resolve(problem)}
                      >
                        {tr("SyncProblemsPage.perehlianuto")}
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
