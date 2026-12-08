import { useState } from "react";
import { useRecordContext } from "react-admin";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import PhotoRoundedIcon from "@mui/icons-material/PhotoRounded";
import { ACTIONS, VALUATIONS_RESOURCE } from "./liabilityApi";
import { ActionDialog, FilePreviewDialog } from "./liabilityDialogs";

const CLAIM_STATUS = {
  Pending: { label: "На розгляді", color: "warning" },
  Accepted: { label: "Прийнято", color: "success" },
  Rejected: { label: "Відхилено", color: "default" },
};

const formatDate = (value) => (value ? new Date(value).toLocaleString("uk-UA") : "—");

const Section = ({ title, children }) => (
  <Box sx={{ flex: 1, minWidth: 260 }}>
    <Typography variant="subtitle2" gutterBottom>
      {title}
    </Typography>
    <Stack spacing={1} alignItems="flex-start">
      {children}
    </Stack>
  </Box>
);

/** Розгорнутий запис: що сталося з інструментом і що надіслав працівник. */
export const LiabilityDetails = () => {
  const record = useRecordContext();
  const [preview, setPreview] = useState(null);
  const [action, setAction] = useState(null);

  if (!record) return null;
  const { claim } = record;

  return (
    <Box sx={{ display: "flex", gap: 4, flexWrap: "wrap", py: 1 }}>
      <Section title="Пошкодження">
        <Typography variant="body2">
          {record.damageNote || "Працівник не залишив опису"}
        </Typography>
        {record.hasDamagePhoto && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<PhotoRoundedIcon />}
            onClick={() =>
              setPreview({
                path: `tool-assignments/${record.toolAssignmentId}/damage-photo`,
                name: "Фото пошкодження",
                contentType: "image/jpeg",
              })
            }
          >
            Фото пошкодження
          </Button>
        )}
        {record.note && record.note !== record.damageNote && (
          <Typography variant="body2" color="text.secondary">
            Примітка: {record.note}
          </Typography>
        )}
      </Section>

      <Section title="Заявка про відшкодування">
        {!claim && (
          <Typography variant="body2" color="text.secondary">
            Працівник ще не надсилав квитанцію
          </Typography>
        )}
        {claim && (
          <>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Chip size="small" {...CLAIM_STATUS[claim.status]} />
              <Typography variant="caption" color="text.secondary">
                {formatDate(claim.submittedAt)}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {claim.description}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ReceiptLongRoundedIcon />}
              onClick={() =>
                setPreview({
                  path: `${VALUATIONS_RESOURCE}/${record.id}/claim/receipt`,
                  name: claim.fileName ?? "Квитанція",
                  contentType: claim.contentType,
                })
              }
            >
              {claim.fileName ?? "Квитанція"}
            </Button>
            {claim.resolutionNote && (
              <Typography variant="body2" color="text.secondary">
                Відповідь: {claim.resolutionNote}
              </Typography>
            )}
            {claim.status === "Pending" && (
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() => setAction(ACTIONS.compensate)}
                >
                  Прийняти оплату
                </Button>
                <Button size="small" color="error" onClick={() => setAction(ACTIONS["reject-claim"])}>
                  Відхилити
                </Button>
              </Box>
            )}
          </>
        )}
      </Section>

      <FilePreviewDialog file={preview} onClose={() => setPreview(null)} />
      {action && <ActionDialog action={action} record={record} onClose={() => setAction(null)} />}
    </Box>
  );
};
