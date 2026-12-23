import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import { useGetList, useRecordContext, useTranslate, useCreatePath } from "react-admin";
import { Link } from "react-router-dom";
import { AuthImage } from "../AuthImage";
import { ToolStateField } from "../ToolState";
import { CurrentHolderField } from "../ToolHoldingFields";
import { CardMetric, CardMetrics } from "./CardGrid";
import { formatDays, useToolAnalytics } from "../../hooks/useAssetAnalytics";
import { useVisible } from "../../hooks/useVisible";
import { dateLocale } from "../../i18n";

const BIG_PAGE = { pagination: { page: 1, perPage: 1000 } };

// Довідники тягнемо одним запитом на всю сітку: однакові параметри →
// react-admin віддає всім карткам той самий кеш.
const useDictionaries = () => {
  const { data: models } = useGetList("models", BIG_PAGE);
  const { data: types } = useGetList("tool-types", BIG_PAGE);
  return { models: models ?? [], types: types ?? [] };
};

/**
 * Картка інструмента: фото + той самий набір полів, що й у рядку таблиці
 * (модель, категорія, статус, наявність, хто тримає, ціна) + короткі
 * показники використання. Клік відкриває екран історії (Show).
 */
export const ToolCard = () => {
  const record = useRecordContext();
  const translate = useTranslate();
  const createPath = useCreatePath();
  const { models, types } = useDictionaries();
  // Показники — окремий запит на інструмент: просимо їх, коли картка наблизилась до видимої частини.
  const [ref, visible] = useVisible("300px");
  const analytics = useToolAnalytics(visible ? record?.id : undefined, { withTransfers: false });

  if (!record) return null;

  const model = models.find((m) => m.id === record.modelId);
  const type = types.find((t) => t.id === record.toolTypeId);

  return (
    <Card
      ref={ref}
      variant="outlined"
      sx={{
        height: "100%",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 8,
          borderColor: "primary.main",
        },
      }}
    >
      <CardActionArea
        component={Link}
        to={createPath({ resource: "tools", id: record.id, type: "show" })}
        sx={{ height: "100%", alignItems: "stretch" }}
      >
        <Box sx={{ p: 1, pb: 0 }}>
          <AuthImage
            path={`tool-photos/tool/${record.id}/cover`}
            alt={record.serialNumber ?? ""}
            height={132}
            emptyLabel={translate("toolsnap.cards.noPhoto")}
          />
        </Box>

        <CardContent sx={{ py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: 0.3 }} noWrap>
            {record.serialNumber || translate("toolsnap.cards.noSerial")}
          </Typography>

          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
            {[model?.title, type?.title].filter(Boolean).join(" · ") || "—"}
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
            <ToolStateField />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {translate("toolsnap.cards.holder")}:
            </Typography>
            <CurrentHolderField />
          </Box>

          <CardMetrics>
            <CardMetric label={translate("toolsnap.metrics.issues")} value={analytics.issueCount} />
            <CardMetric
              label={translate("toolsnap.metrics.inUse")}
              value={formatDays(analytics.workedDays)}
            />
            <CardMetric
              label={
                analytics.activeAssignment
                  ? translate("toolsnap.metrics.state")
                  : translate("toolsnap.metrics.idle")
              }
              value={
                analytics.isOverdue
                  ? translate("toolsnap.metrics.overdue")
                  : analytics.activeAssignment
                    ? translate("toolsnap.metrics.onHands")
                    : formatDays(analytics.idleDays)
              }
              color={analytics.isOverdue ? "error.main" : "text.primary"}
            />
          </CardMetrics>

          <Typography variant="body2" sx={{ mt: 1, fontWeight: 700, color: "secondary.main" }}>
            {record.price != null
              ? `${Math.round(record.price).toLocaleString(dateLocale())} ₴`
              : "—"}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};
