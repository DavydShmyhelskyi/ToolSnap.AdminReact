import { useRef, useState } from "react";
import { Title, useDataProvider, useNotify, usePermissions } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Box, Button, Card, CardContent, Chip, MenuItem, TextField, Typography } from "@mui/material";
import { fetchWithRetry } from "../../admin/dataProvider";
import { API_URL } from "../../config";
import { isAppDeveloper } from "../../utils/roles";
import { errorText, tr } from "../../i18n";
import { QueryState } from "../../components/QueryState";
import { EmptyState } from "../../components/EmptyState";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import { formatMoment } from "../../utils/datetime";

const TYPES = ["contour", "bug", "idea", "urgent"];
const STATUSES = ["new", "in_progress", "done"];

// Власник компанії і адміністратор пишуть запити й бачать усі запити компанії; розробник — усі запити.
export const RequestsPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const client = useQueryClient();
  const { permissions } = usePermissions();
  const developer = isAppDeveloper(permissions);
  const route = developer ? "developer/requests" : "developer-requests";
  const requests = useQuery({ queryKey: [route], queryFn: () => dataProvider.getResource(route) });
  const [type, setType] = useState("idea");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const picker = useRef(null);

  const send = async (event) => {
    event.preventDefault();
    const form = new FormData();
    form.append("Type", type);
    form.append("Text", text);
    if (file) form.append("File", file);
    setBusy(true);
    const response = await fetchWithRetry(`${API_URL}/developer-requests`, {
      method: "POST",
      body: form,
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok)
      return notify(response ? errorText(await response.text()) : tr("tokenManager.server_nedostupnyi"), {
        type: "error",
      });
    setText("");
    setFile(null);
    notify(tr("requests.sent"), { type: "success" });
    requests.refetch();
  };

  const setStatus = async (id, status) => {
    try {
      await dataProvider.patchAction(`developer/requests/${id}`, { status });
    } catch (error) {
      notify(error.message, { type: "error" });
    }
    client.invalidateQueries({ queryKey: [route] });
  };

  const openFile = async (id) => {
    try {
      window.open(
        URL.createObjectURL(await dataProvider.getBlob(`${route}/${id}/file`)),
        "_blank",
        "noopener",
      );
    } catch (error) {
      notify(error.message, { type: "error" });
    }
  };

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2, maxWidth: 800 }}>
      <Title title={tr("requests.title")} />
      {!developer && (
        <Card>
          <CardContent component="form" onSubmit={send} sx={{ display: "grid", gap: 1.5 }}>
            <TextField
              select
              size="small"
              label={tr("requests.type")}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {TYPES.map((value) => (
                <MenuItem key={value} value={value}>
                  {tr(`requests.type.${value}`)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              multiline
              minRows={3}
              required
              label={tr("requests.text")}
              value={text}
              onChange={(e) => setText(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 4000 } }}
            />
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              {/* Справжня кнопка, а не <label>: вона відкриває вибір файлу й із клавіатури. */}
              <Button type="button" variant="outlined" onClick={() => picker.current.click()}>
                {tr("requests.photo")}
              </Button>
              <input
                ref={picker}
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <Typography variant="body2">{file?.name}</Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button type="submit" variant="contained" disabled={busy || !text.trim()}>
                {tr("requests.send")}
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
      <QueryState query={requests} />
      {requests.data?.length === 0 && (
        <EmptyState icon={SupportAgentRoundedIcon} title={tr("requests.none")} hint={tr("empty.requests")} />
      )}
      {(requests.data ?? []).map((r) => (
        <Card key={r.id}>
          <CardContent sx={{ display: "grid", gap: 1 }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
              <Chip
                size="small"
                color={r.type === "urgent" ? "error" : "default"}
                label={tr(`requests.type.${r.type}`)}
              />
              <Typography variant="body2" color="text.secondary">
                {[r.companyName, r.authorName, formatMoment(r.createdAt)].filter(Boolean).join(" · ")}
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              {developer ? (
                <TextField
                  select
                  size="small"
                  value={r.status}
                  onChange={(e) => setStatus(r.id, e.target.value)}
                  slotProps={{ htmlInput: { "aria-label": tr("devaccess.state") } }}
                >
                  {STATUSES.map((value) => (
                    <MenuItem key={value} value={value}>
                      {tr(`requests.status.${value}`)}
                    </MenuItem>
                  ))}
                </TextField>
              ) : (
                <Chip size="small" label={tr(`requests.status.${r.status}`)} />
              )}
            </Box>
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{r.text}</Typography>
            {r.hasFile && (
              <Button size="small" sx={{ justifySelf: "start" }} onClick={() => openFile(r.id)}>
                {tr("requests.open_photo")}
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};
