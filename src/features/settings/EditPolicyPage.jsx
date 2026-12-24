import { useState } from "react";
import { Title, useDataProvider, useNotify } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import { QueryState } from "../../components/QueryState";
import { tr } from "../../i18n";

const FIELDS = [
  ["maxDays", 0, 366],
  ["closeWorkingDay", 1, 15],
  ["closeHour", 0, 23],
];

// «Термін редагування»: два правила разом, одні на компанію, для змін і фотозвітів.
export const EditPolicyPage = () => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const policy = useQuery({
    queryKey: ["edit-policy"],
    queryFn: () => dataProvider.getResource("edit-policy"),
  });
  // Лише те, що людина змінила: решта — як на сервері.
  const [edited, setEdited] = useState({});
  const values = policy.data && { ...policy.data, ...edited };

  const save = async (event) => {
    event.preventDefault();
    const result = await dataProvider.sendJson("PUT", "edit-policy", {
      maxDays: Number(values.maxDays),
      closeWorkingDay: Number(values.closeWorkingDay),
      closeHour: Number(values.closeHour),
    });
    notify(result.ok ? tr("editpolicy.saved") : result.message, { type: result.ok ? "success" : "error" });
  };

  return (
    <Box sx={{ py: 2, maxWidth: 1100 }}>
      <Title title={tr("editpolicy.title")} />
      <QueryState query={policy} />
      {values && (
        <Card>
          <CardContent
            component="form"
            onSubmit={save}
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
            }}
          >
            <Typography variant="body2" sx={{ gridColumn: "1 / -1" }}>
              {tr("editpolicy.hint")}
            </Typography>
            {FIELDS.map(([name, min, max]) => (
              <TextField
                key={name}
                size="small"
                type="number"
                name={name}
                label={tr(`editpolicy.${name}`)}
                value={values[name]}
                required
                slotProps={{ htmlInput: { min, max } }}
                onChange={(e) => setEdited({ ...edited, [name]: e.target.value })}
              />
            ))}
            <Button type="submit" variant="contained" sx={{ justifySelf: "start", gridColumn: "1 / -1" }}>
              {tr("common.save")}
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};
