import { useState } from "react";
import { useDataProvider, useNotify, Title } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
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

const PROBLEMS_KEY = ["sync-problems"];

// Дії, які телефон не зміг провести: відхилені сервером (наприклад, двоє взяли
// один інструмент) і ті, що надійшли з вимкненого пристрою й чекають перегляду.
export const SyncProblemsPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(null);

  const { data = [], isPending, error } = useQuery({
    queryKey: PROBLEMS_KEY,
    queryFn: () => dataProvider.getResource("sync/problems"),
  });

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
    <Box sx={{ p: 2 }}>
      <Title title="Дії з телефонів" />
      <Typography variant="h5" gutterBottom>
        Дії, що не пройшли
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Телефон надсилає дії, зроблені без зв'язку. Якщо сервер їх не прийняв або їх
        надіслав вимкнений пристрій, вони потрапляють сюди. Нічого не виконується
        автоматично: рішення за вами.
      </Typography>

      {error && <Alert severity="error">{error.message}</Alert>}
      {!isPending && data.length === 0 && <Alert severity="success">Усі дії пройшли.</Alert>}

      {data.length > 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Працівник</TableCell>
                <TableCell>Дія</TableCell>
                <TableCell>Чому не пройшла</TableCell>
                <TableCell>Зроблено на телефоні</TableCell>
                <TableCell>Отримано сервером</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((problem) => (
                <TableRow key={problem.id}>
                  <TableCell>{problem.userName ?? "—"}</TableCell>
                  <TableCell>
                    {problem.summary ?? problem.type}
                    {problem.status === "review" && (
                      <Chip size="small" label="вимкнений пристрій" sx={{ ml: 1 }} />
                    )}
                  </TableCell>
                  <TableCell>{problem.error ?? "—"}</TableCell>
                  <TableCell>{formatMoment(problem.occurredAt)}</TableCell>
                  <TableCell>{formatMoment(problem.receivedAt)}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      {problem.hasFile && (
                        <Button size="small" onClick={() => openFile(problem)}>
                          Фото
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={busy === problem.id}
                        onClick={() => resolve(problem)}
                      >
                        Переглянуто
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
