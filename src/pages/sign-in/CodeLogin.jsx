import { useCallback, useEffect, useRef, useState } from "react";
import { useLogin } from "react-admin";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { API_URL } from "../../config";

const POLL_MS = 2000;

// Вхід за кодом: панель показує код, замовник вводить його в мобільному застосунку
// й підтверджує вхід. Токен панель отримує сама, за секретом, якого немає на екрані.
export default function CodeLogin() {
  const login = useLogin();
  const [request, setRequest] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const stopped = useRef(false);
  // Опитування не накладаються: повільна відповідь не має затерти токен новою спробою.
  const polling = useRef(false);

  const start = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/admin-login/request`, { method: "POST" });
      if (!response.ok) {
        throw new Error(
          response.status === 429
            ? "Забагато спроб. Зачекайте хвилину."
            : "Не вдалося отримати код. Спробуйте ще раз."
        );
      }
      const data = await response.json();
      stopped.current = false;
      setRequest(data);
      setSecondsLeft(Math.max(0, Math.round((new Date(data.expiresAt) - new Date()) / 1000)));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const poll = useCallback(
    async (current) => {
      if (polling.current || stopped.current) return;
      polling.current = true;
      try {
        await login({ requestId: current.requestId, secret: current.secret });
        stopped.current = true;
      } catch (e) {
        if (e.pending || stopped.current) return;
        // Код прострочено, відхилено або секрет не підійшов: зупиняємось.
        stopped.current = true;
        setRequest(null);
        setError(e.message || "Вхід не вдався. Запросіть новий код.");
      } finally {
        polling.current = false;
      }
    },
    [login]
  );

  // Питаємо, чи підтвердили, лише поки код на екрані (дві хвилини).
  useEffect(() => {
    if (!request) return undefined;
    const timer = setInterval(() => {
      if (stopped.current) return;
      setSecondsLeft((value) => {
        if (value <= 1) {
          stopped.current = true;
          setRequest(null);
          setError("Код прострочено. Запросіть новий.");
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    const poller = setInterval(() => poll(request), POLL_MS);
    return () => {
      clearInterval(timer);
      clearInterval(poller);
    };
  }, [request, poll]);

  if (!request) {
    return (
      <Stack spacing={1.5} sx={{ width: "100%" }}>
        {error && <Alert severity="error">{error}</Alert>}
        <Button fullWidth variant="contained" onClick={start} disabled={busy}>
          {busy ? <CircularProgress size={22} /> : "Увійти через застосунок"}
        </Button>
        <Typography variant="body2" color="text.secondary">
          Замовник чи адміністратор підтверджує вхід у мобільному застосунку ToolSnap.
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={2} alignItems="center" sx={{ width: "100%" }}>
      <Typography variant="body2" color="text.secondary" textAlign="center">
        Відкрийте застосунок ToolSnap → меню → «Вхід у панель» і введіть код:
      </Typography>
      <Box
        aria-label="Код входу"
        sx={{
          fontFamily: "monospace",
          fontSize: "2.6rem",
          letterSpacing: "0.4em",
          pl: "0.4em",
          fontWeight: 700,
        }}
      >
        {request.code}
      </Box>
      <Typography variant="body2" color="text.secondary">
        Код діє ще {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
      </Typography>
      <Stack direction="row" spacing={1} alignItems="center">
        <CircularProgress size={16} />
        <Typography variant="body2">Очікуємо підтвердження в застосунку…</Typography>
      </Stack>
      <Button
        size="small"
        onClick={() => {
          stopped.current = true;
          setRequest(null);
        }}
      >
        Скасувати
      </Button>
    </Stack>
  );
}
