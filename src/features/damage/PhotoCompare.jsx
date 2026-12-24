import { useState } from "react";
import { useDataProvider, useNotify } from "react-admin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Skeleton,
  Slider,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { currentLanguage, tr } from "../../i18n";
import { defaultPair, photoMoments } from "./photoMoments";
import { formatMoment as moment } from "../../utils/datetime";

const usePhoto = (sessionId) => {
  const dataProvider = useDataProvider();
  return useQuery({
    queryKey: ["session-photo", sessionId],
    queryFn: async () => {
      const files = await dataProvider.getResource(`photos-for-detection/session/${sessionId}/files`);
      const content = files?.[0]?.content ?? files?.[0]?.contentBase64;
      return content ? `data:image/jpeg;base64,${content}` : null;
    },
    staleTime: Infinity,
  });
};

const HEIGHT = 320;
const image = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" };

const Tag = ({ side, children }) => (
  <Box
    sx={{
      position: "absolute",
      top: 8,
      [side]: 8,
      px: 1,
      py: 0.25,
      borderRadius: 1,
      bgcolor: "rgba(0,0,0,.72)",
      color: "#fff",
      fontSize: 13,
      fontWeight: 700,
      pointerEvents: "none",
    }}
  >
    {children}
  </Box>
);

/** Два знімки один над одним: повзунок відкриває «після» поверх «до». */
export const Curtain = ({ before, after }) => {
  const [position, setPosition] = useState(50);
  // Рамка тримає пропорції знімка: інакше для вертикального фото половина повзунка порожня.
  const [ratio, setRatio] = useState(1);
  const first = usePhoto(before);
  const second = usePhoto(after);

  if (first.isPending || second.isPending) return <Skeleton variant="rounded" height={HEIGHT} />;
  if (first.isError || second.isError)
    return <Alert severity="error">{tr("dataProvider.ne_vdalosia_zavantazhyty_fail")}</Alert>;
  if (!first.data || !second.data) return <Alert severity="info">{tr("compare.no_photo")}</Alert>;

  return (
    <Box sx={{ width: ratio * HEIGHT, maxWidth: "100%", mx: "auto" }}>
      <Box
        sx={{
          position: "relative",
          height: HEIGHT,
          borderRadius: 2,
          overflow: "hidden",
          bgcolor: "action.hover",
        }}
      >
        <Box
          component="img"
          src={first.data}
          alt={tr("compare.before")}
          sx={image}
          onLoad={({ target }) =>
            target.naturalHeight && setRatio(Math.max(0.6, target.naturalWidth / target.naturalHeight))
          }
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 0 0 ${position}%)`,
            bgcolor: "background.paper",
          }}
        >
          <Box component="img" src={second.data} alt={tr("compare.after")} sx={image} />
        </Box>
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${position}%`,
            width: 3,
            ml: "-1.5px",
            bgcolor: "#fff",
            boxShadow: "0 0 0 1px rgba(0,0,0,.5)",
          }}
        />
        <Tag side="left">{tr("compare.before")}</Tag>
        <Tag side="right">{tr("compare.after")}</Tag>
      </Box>
      <Box sx={{ px: 1 }}>
        <Slider
          value={position}
          onChange={(_, value) => setPosition(value)}
          aria-label={tr("compare.slider")}
        />
      </Box>
    </Box>
  );
};

/** Що ШІ помітив, порівнюючи два знімки. */
export const Hint = ({ result }) => {
  const language = currentLanguage() === "en" ? "en" : "uk";
  if (!result.comparable) return <Alert severity="info">{tr("compare.not_comparable")}</Alert>;
  if (result.findings.length === 0) return <Alert severity="success">{tr("compare.nothing_new")}</Alert>;
  return (
    <Alert severity="warning">
      <Typography variant="subtitle2" component="p">
        {tr("compare.found")}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {result.findings.map((f) => (
          <li key={f.en}>
            {f[language]} ({tr("compare.confidence", { percent: Math.round(f.confidence * 100) })})
          </li>
        ))}
      </Box>
    </Alert>
  );
};

/**
 * Фото «до» й «після» в репорті. ШІ — лише за кнопкою, бо кожна перевірка входить у денний ліміт,
 * і лише підказка: ні статусу, ні платника, ні суми вона не заповнює.
 */
export const PhotoCompare = ({ details }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const client = useQueryClient();
  const reportId = details.report.id;
  const moments = photoMoments(details);
  const start = defaultPair(details) ?? { before: moments[0]?.id, after: moments.at(-1)?.id };
  const [pair, setPair] = useState(start);
  const [busy, setBusy] = useState(false);

  const key = ["comparisons", reportId];
  const saved = useQuery({
    queryKey: key,
    queryFn: () => dataProvider.getResource(`damage-reports/${reportId}/comparisons`),
  });
  if (moments.length < 2) return null;

  const same = pair.before === pair.after;
  const result = (Array.isArray(saved.data) ? saved.data : []).find(
    (c) => c.beforeSessionId === pair.before && c.afterSessionId === pair.after,
  );

  const ask = async () => {
    setBusy(true);
    const answer = await dataProvider.sendJson("POST", `damage-reports/${reportId}/comparisons`, {
      beforeSessionId: pair.before,
      afterSessionId: pair.after,
    });
    setBusy(false);
    if (!answer.ok) return notify(answer.message, { type: "error" });
    client.setQueryData(key, (rows) => [answer.data, ...(Array.isArray(rows) ? rows : [])]);
  };

  const choose = (side) => (
    <TextField
      select
      size="small"
      fullWidth
      label={tr(`compare.${side}`)}
      value={pair[side]}
      onChange={(e) => setPair({ ...pair, [side]: e.target.value })}
    >
      {moments.map((m) => (
        <MenuItem key={m.id} value={m.id}>
          {m.label} · {moment(m.at)}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <Box component="section" aria-label={tr("compare.title")} sx={{ display: "grid", gap: 1.5 }}>
      <Typography variant="subtitle2">{tr("compare.title")}</Typography>
      <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {choose("before")}
        {choose("after")}
      </Box>
      {same ? (
        <Alert severity="info">{tr("compare.same")}</Alert>
      ) : (
        <Curtain before={pair.before} after={pair.after} />
      )}
      {result ? (
        <Hint result={result} />
      ) : (
        <Button
          variant="outlined"
          onClick={ask}
          disabled={busy || same || saved.isPending}
          sx={{ justifySelf: "start" }}
          startIcon={busy ? <CircularProgress size={18} /> : <AutoAwesomeRoundedIcon />}
        >
          {tr(busy ? "compare.asking" : "compare.ask")}
        </Button>
      )}
      <Typography variant="caption" color="text.secondary">
        {tr("compare.disclaimer")}
      </Typography>
    </Box>
  );
};
