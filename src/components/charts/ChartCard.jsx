import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { tr } from "../../i18n";

// Картка графіка: заголовок, сам графік і ті самі числа таблицею — для скрінрідера й точних значень.
export const ChartCard = ({ title, hint, loading, error, empty, columns, rows, children }) => {
  const [table, setTable] = useState(false);
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%" }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700 }}>
              {title}
            </Typography>
            {hint && (
              <Typography variant="body2" color="text.secondary">
                {hint}
              </Typography>
            )}
          </Box>
          {!loading && !error && !empty && (
            <Button
              size="small"
              onClick={() => setTable((v) => !v)}
              aria-pressed={table}
              aria-label={`${tr("charts.as_table")}: ${title}`}
            >
              {table ? tr("charts.as_chart") : tr("charts.as_table")}
            </Button>
          )}
        </Box>
        {error ? (
          <Alert severity="warning">{tr("Dashboard.ne_vdalosia_zavantazhyty_onovit")}</Alert>
        ) : loading ? (
          <Skeleton variant="rounded" height={180} />
        ) : empty ? (
          <Typography color="text.secondary" sx={{ py: 5, textAlign: "center" }}>
            {empty}
          </Typography>
        ) : table ? (
          <Box sx={{ maxHeight: 280, overflow: "auto" }}>
            <Table size="small" aria-label={title}>
              <TableHead>
                <TableRow>
                  {columns.map((c, i) => (
                    <TableCell key={c} align={i ? "right" : "left"}>
                      {c}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row[0]}>
                    {row.map((cell, i) => (
                      <TableCell key={columns[i]} align={i ? "right" : "left"}>
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
};
