import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { QueryState } from "../../components/QueryState";
import uk from "../../i18n/uk.json";
import en from "../../i18n/en.json";
import { LANGUAGES, tr } from "../../i18n";

const BUILT_IN = { uk, en };
const PAGE = 30;

// Переклади редагує лише розробник застосунку: значення з бази перекриває вбудований рядок.
export const TranslationsPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const [language, setLanguage] = useState("en");
  const saved = useQuery({
    queryKey: ["translations", language],
    queryFn: () => dataProvider.getResource(`translations/${language}`),
  });
  const entries = saved.data?.entries ?? {};
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState({});

  const needle = query.trim().toLowerCase();
  const keys = Object.keys(uk).filter(
    (key) =>
      !needle ||
      [key, uk[key], entries[key] ?? BUILT_IN[language][key]].some((text) =>
        text?.toLowerCase().includes(needle),
      ),
  );

  const save = async (key) => {
    const result = await dataProvider.sendJson("PUT", `translations/${language}`, {
      key,
      value: drafts[key],
    });
    if (!result.ok) return notify(result.message, { type: "error" });
    notify(tr("translations.saved"), { type: "success" });
    setDrafts((current) => ({ ...current, [key]: undefined }));
    saved.refetch();
  };

  const reset = async (key) => {
    try {
      await dataProvider.deleteAction(`translations/${language}?key=${encodeURIComponent(key)}`);
    } catch (error) {
      notify(error.message, { type: "error" });
    }
    saved.refetch();
  };

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("translations.title")} />
      <Box sx={{ display: "flex", gap: 2 }}>
        <TextField
          select
          size="small"
          sx={{ minWidth: 180 }}
          label={tr("profile.language")}
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            // Незбережений переклад належить попередній мові.
            setDrafts({});
          }}
        >
          {LANGUAGES.map((l) => (
            <MenuItem key={l.code} value={l.code}>
              {l.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          fullWidth
          label={tr("translations.search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Box>
      <Typography variant="body2" color="text.secondary">
        {tr("translations.found", { count: keys.length })}
      </Typography>
      <QueryState query={saved} />
      {keys.slice(0, PAGE).map((key) => (
        <Box key={key} sx={{ display: "grid", gap: 0.5, borderBottom: 1, borderColor: "divider", pb: 1 }}>
          <Typography variant="caption" color="text.secondary">
            {key} — {uk[key]}
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <TextField
              size="small"
              fullWidth
              multiline
              slotProps={{ htmlInput: { "aria-label": key } }}
              value={drafts[key] ?? entries[key] ?? BUILT_IN[language][key] ?? ""}
              onChange={(e) => setDrafts({ ...drafts, [key]: e.target.value })}
            />
            <Button onClick={() => save(key)} disabled={!drafts[key]}>
              {tr("common.save")}
            </Button>
            <Button onClick={() => reset(key)} disabled={entries[key] === undefined}>
              {tr("translations.reset")}
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
};
