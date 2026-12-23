import { useState } from "react";
import { useRecordContext } from "react-admin";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import PhotoRoundedIcon from "@mui/icons-material/PhotoRounded";
import { ACTIONS, VALUATIONS_RESOURCE } from "./liabilityApi";
import { ActionDialog, FilePreviewDialog } from "./liabilityDialogs";
import { canEditHere } from "../developer/company";
import { dateLocale, tr } from "../../i18n";

const CLAIM_STATUS = {
  Pending: { label: tr("LiabilityDetails.na_rozhliadi"), color: "warning" },
  Accepted: { label: tr("LiabilityDetails.pryiniato"), color: "success" },
  Rejected: { label: tr("LiabilityDetails.vidkhyleno"), color: "default" },
};

const formatDate = (value) => (value ? new Date(value).toLocaleString(dateLocale()) : "—");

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
      <Section title={tr("LiabilityDetails.poshkodzhennia")}>
        <Typography variant="body2">
          {record.damageNote || tr("LiabilityDetails.pratsivnyk_ne_zalyshyv_opysu")}
        </Typography>
        {record.hasDamagePhoto && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<PhotoRoundedIcon />}
            onClick={() =>
              setPreview({
                path: `tool-assignments/${record.toolAssignmentId}/damage-photo`,
                name: tr("LiabilityDetails.foto_poshkodzhennia"),
                contentType: "image/jpeg",
              })
            }
          >
            {tr("LiabilityDetails.foto_poshkodzhennia")}
          </Button>
        )}
        {record.note && record.note !== record.damageNote && (
          <Typography variant="body2" color="text.secondary">
            {tr("LiabilityDetails.prymitka")}{" "}{record.note}
          </Typography>
        )}
      </Section>

      <Section title={tr("LiabilityDetails.zaiavka_pro_vidshkoduvannia")}>
        {!claim && (
          <Typography variant="body2" color="text.secondary">
            {tr("LiabilityDetails.pratsivnyk_shche_ne_nadsylav")}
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
                  name: claim.fileName ?? tr("LiabilityDetails.kvytantsiia"),
                  contentType: claim.contentType,
                })
              }
            >
              {claim.fileName ?? tr("LiabilityDetails.kvytantsiia")}
            </Button>
            {claim.resolutionNote && (
              <Typography variant="body2" color="text.secondary">
                {tr("LiabilityDetails.vidpovid")}{" "}{claim.resolutionNote}
              </Typography>
            )}
            {claim.status === "Pending" && canEditHere("damage.liabilities") && (
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() => setAction(ACTIONS.compensate)}
                >
                  {tr("LiabilityDetails.pryiniaty_oplatu")}
                </Button>
                <Button size="small" color="error" onClick={() => setAction(ACTIONS["reject-claim"])}>
                  {tr("LiabilityDetails.vidkhylyty")}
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
