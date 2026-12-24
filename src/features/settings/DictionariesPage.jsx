import { Title } from "react-admin";
import { Link } from "react-router-dom";
import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import { DICTIONARY_SECTIONS } from "../../admin/layout/menuTree";
import { tr } from "../../i18n";

export const DictionariesPage = () => {
  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("dictionaries.title")} />
      {DICTIONARY_SECTIONS.map(([title, links]) => (
        <Box key={title} sx={{ display: "grid", gap: 1 }}>
          <Typography variant="h6">{tr(title)}</Typography>
          <Box
            sx={{
              display: "grid",
              gap: 1,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
            }}
          >
            {links.map(({ to, label }) => (
              <Card key={to}>
                <CardActionArea component={Link} to={to}>
                  <CardContent>{tr(label)}</CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
};
