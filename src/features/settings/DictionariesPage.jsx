import { Title } from "react-admin";
import { Link } from "react-router-dom";
import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import { tr } from "../../i18n";

const SECTIONS = [
  ["dictionaries.tools", [
    ["/tool-types", "Menu.katehorii_instrumentu"],
    ["/brands", "Menu.brendy_instrumentu"],
    ["/models", "Menu.modeli_instrumentu"],
    ["/tool-statuses", "Menu.statusy_instrumentu"],
  ]],
  ["dictionaries.vehicles", [
    ["/vehicle-categories", "Menu.katehorii_tekhniky"],
    ["/vehicle-brands", "Menu.brendy_tekhniky"],
    ["/vehicle-models", "Menu.modeli_tekhniky"],
    ["/vehicle-statuses", "Menu.statusy_tekhniky"],
    ["/vehicle-document-types", "Menu.typy_dokumentiv"],
  ]],
  ["dictionaries.system", [
    ["/action-types", "Menu.typy_dii"],
    ["/photo-types", "Menu.typy_foto"],
  ]],
];

export const DictionariesPage = () => {

  return (
    <Box sx={{ py: 2, display: "grid", gap: 2 }}>
      <Title title={tr("dictionaries.title")} />
      {SECTIONS.map(([title, links]) => (
        <Box key={title} sx={{ display: "grid", gap: 1 }}>
          <Typography variant="h6">{tr(title)}</Typography>
          <Box sx={{ display: "grid", gap: 1, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" } }}>
            {links.map(([to, label]) => (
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
