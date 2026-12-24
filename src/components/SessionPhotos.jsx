import { useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, Typography } from "@mui/material";
import { AuthImage } from "./AuthImage";
import { PhotoButton } from "./PhotoButton";
import { tr } from "../i18n";

// Усі фото сесії; дотик відкриває фото цілком.
export const SessionPhotos = ({ sessionId, label }) => {
  const [count, setCount] = useState(1);
  const [opened, setOpened] = useState(null);
  if (!sessionId) return null;
  const path = `photos-for-detection/session/${sessionId}/files`;
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {Array.from({ length: count }, (_, index) => (
          <PhotoButton
            key={index}
            width={128}
            label={`${label}: ${tr("damage.open_photo", { index: index + 1 })}`}
            onClick={() => setOpened(index)}
          >
            <AuthImage
              path={path}
              mode="json"
              index={index}
              height={96}
              alt=""
              onLoaded={index === 0 ? setCount : undefined}
            />
          </PhotoButton>
        ))}
      </Box>
      {opened !== null && (
        <Dialog
          open
          onClose={() => setOpened(null)}
          maxWidth="md"
          fullWidth
          slotProps={{ paper: { "aria-label": label } }}
        >
          <DialogContent sx={{ p: 1 }}>
            <AuthImage path={path} mode="json" index={opened} height="70vh" fit="contain" alt={label} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpened(null)}>{tr("damage.close")}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};
